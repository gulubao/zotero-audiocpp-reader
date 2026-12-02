/* Plays a stream of 16-bit little-endian mono PCM while it arrives: each received block becomes an audio buffer that
 * is scheduled right after the previous one. One player plays one stream; a new reading uses a new player. */
class PcmStreamPlayer {
  constructor(window, sampleRate) {
    // An audio context at the stream's own rate plays the samples without resampling them.
    this._context = new window.AudioContext({ sampleRate });
    this._nextStart = 0;
    this._stopped = false;
    this._finished = new Promise(resolve => { this._finish = resolve; });
  }

  /** Resolves when the last sample has been played, or when stop() ends the playback earlier. */
  async play(stream) {
    const reader = stream.getReader();
    // A block can end in the middle of a 2-byte sample; that byte is kept and prepended to the next block.
    let pending = new Uint8Array(0);
    let lastSource = null;
    for (let read = await reader.read(); !read.done; read = await reader.read()) {
      const bytes = new Uint8Array(pending.length + read.value.length);
      bytes.set(pending);
      bytes.set(read.value, pending.length);
      const whole = bytes.length - (bytes.length % 2);
      pending = bytes.slice(whole);
      if (whole) lastSource = this._schedule(new Int16Array(bytes.buffer, 0, whole / 2));
    }
    if (lastSource) lastSource.addEventListener("ended", () => this.stop());
    else this.stop();
    await this._finished;
  }

  /** Stops playing at once and releases the audio device. */
  stop() {
    if (this._stopped) return;
    this._stopped = true;
    this._context.close();
    this._finish();
  }

  _schedule(samples) {
    const buffer = this._context.createBuffer(1, samples.length, this._context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) channel[i] = samples[i] / 32768;
    const source = this._context.createBufferSource();
    source.buffer = buffer;
    source.connect(this._context.destination);
    // A block that arrives after the previous one has finished starts now instead of in the past.
    this._nextStart = Math.max(this._nextStart, this._context.currentTime);
    source.start(this._nextStart);
    this._nextStart += buffer.duration;
    return source;
  }
}
