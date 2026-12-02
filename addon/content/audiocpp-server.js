/* The HTTP interface of an audio.cpp server (audiocpp_server): its model list and its OpenAI-compatible
 * /v1/audio/speech endpoint. Requests use the fetch of Zotero's main window, whose system principal is not subject
 * to cross-origin restrictions. */
class AudioCppServer {
  constructor(prefs) {
    this._prefs = prefs;
  }

  /** The ids of the text-to-speech models the server has configured. */
  async speechModels() {
    const response = await this._fetch("/v1/models", { method: "GET" });
    const { data } = await response.json();
    return data.filter(model => model.task === "tts").map(model => model.id);
  }

  /** Synthesizes `text` with the configured model and returns the body stream of 16-bit little-endian mono PCM,
   *  which the server sends while it generates. */
  async speechStream(text, signal) {
    const response = await this._speech({ input: text, response_format: "pcm", stream_format: "audio" }, signal);
    return response.body;
  }

  /** Synthesizes a short phrase as a WAV file and returns its sample rate in Hz (the fmt chunk's field at byte 24). */
  async measureSampleRate() {
    const response = await this._speech({ input: "Hello.", response_format: "wav" });
    return new DataView(await response.arrayBuffer()).getUint32(24, true);
  }

  _speech(fields, signal) {
    const body = { model: this._prefs.get("model"), options: JSON.parse(this._prefs.get("options")), ...fields };
    return this._fetch("/v1/audio/speech", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  }

  /** The server answers a failed request with {"error": {"message": …}}; that message becomes the thrown error. */
  async _fetch(path, init) {
    const response = await Zotero.getMainWindow().fetch(this._prefs.get("server") + path, init);
    if (!response.ok) throw new Error((await response.json()).error.message);
    return response;
  }
}
