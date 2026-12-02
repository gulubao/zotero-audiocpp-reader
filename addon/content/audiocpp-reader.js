/* Zotero → audio.cpp Read Aloud. Text selected in the Zotero reader is sent to a local audio.cpp server, and the
 * audio is played while the server generates it. One reading plays at a time: a new reading stops the current one.
 * This class wires the parts together and reports failures in Zotero. */
class AudioCppReader {
  static PREF_BRANCH = "extensions.zotero-audiocpp-reader.";
  static FTL_FILE = "zotero-audiocpp-reader.ftl";
  static ERROR_CLOSE_MS = 20000;

  constructor({ id, rootURI }) {
    this._id = id;
    this._rootURI = rootURI;
    this._l10n = new Localization([AudioCppReader.FTL_FILE], true);
    this._prefs = {
      get: name => Zotero.Prefs.get(AudioCppReader.PREF_BRANCH + name, true),
      set: (name, value) => Zotero.Prefs.set(AudioCppReader.PREF_BRANCH + name, value, true),
    };
    this._server = new AudioCppServer(this._prefs);
    this._preferencesPane = new PreferencesPane({
      server: this._server,
      setSampleRate: rate => this._prefs.set("sampleRate", rate),
    });
    this._readerIntegration = new ReaderIntegration({
      pluginID: id,
      string: id => this._string(id),
      isReading: () => this._reading !== null,
      onRead: text => this.read(text),
      onStop: () => this.stop(),
    });
    // The current reading: the abort controller of its request and its player.
    this._reading = null;
  }

  async startup() {
    this._readerIntegration.register();
    await Zotero.PreferencePanes.register({
      pluginID: this._id,
      src: this._rootURI + "preferences.xhtml",
      label: this._string("audiocpp-reader-prefs-label"),
    });
  }

  shutdown() {
    this.stop();
  }

  /** Called by the settings pane's onload handler. */
  attachPreferences(window) {
    this._preferencesPane.attach(window);
  }

  /** Reads `text` aloud, after stopping the current reading. */
  async read(text) {
    this.stop();
    // The plugin scope has no AbortController; the main window's one matches the fetch the server uses.
    const window = Zotero.getMainWindow();
    const reading = {
      request: new window.AbortController(),
      player: new PcmStreamPlayer(window, this._prefs.get("sampleRate")),
    };
    this._reading = reading;
    try {
      await reading.player.play(await this._server.speechStream(text, reading.request.signal));
    }
    catch (error) {
      // A reading that was stopped ends with the abort of its request; that is not a failure.
      if (!reading.request.signal.aborted) this._reportError(error);
    }
    // A failed request leaves the player's audio context open.
    reading.player.stop();
    if (this._reading === reading) this._reading = null;
  }

  stop() {
    if (this._reading === null) return;
    this._reading.request.abort();
    this._reading.player.stop();
    this._reading = null;
  }

  _reportError(error) {
    const notice = new Zotero.ProgressWindow({ closeOnClick: true });
    notice.changeHeadline(this._string("audiocpp-reader-headline"));
    new notice.ItemProgress(null, this._string("audiocpp-reader-failed")).setError();
    notice.addDescription(error.message);
    notice.show();
    notice.startCloseTimer(AudioCppReader.ERROR_CLOSE_MS);
    Zotero.logError(error);
  }

  /** Zotero registers the plugin's locale/<language>/ folder for Fluent and provides Localization in the plugin scope. */
  _string(id) {
    return this._l10n.formatValueSync(id);
  }
}
