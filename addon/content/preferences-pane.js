/* The plugin's pane in Zotero's settings. Zotero binds each input to its preference through the `preference`
 * attribute; this class fills the model list from the server and, whenever the server, the model or its options
 * change, synthesizes a short phrase to check the setting and to store the model's sample rate. Zotero updates the
 * preference in its own listener, which is registered before these and therefore runs first. */
class PreferencesPane {
  constructor({ server, setSampleRate }) {
    this._server = server;
    this._setSampleRate = setSampleRate;
  }

  /** Called by the pane's onload handler with the settings window. */
  attach(window) {
    const document = window.document;
    const status = document.getElementById("audiocpp-reader-status");
    const models = document.getElementById("audiocpp-reader-model");
    const show = (id, args) => document.l10n.setAttributes(status, id, args);

    const check = async () => {
      show("audiocpp-reader-prefs-checking");
      try {
        const rate = await this._server.measureSampleRate();
        this._setSampleRate(rate);
        show("audiocpp-reader-prefs-ready", { rate });
      }
      catch (error) {
        show("audiocpp-reader-prefs-failed", { message: error.message });
      }
    };

    const loadModels = async () => {
      try {
        const ids = await this._server.speechModels();
        models.menupopup.replaceChildren(...ids.map(id => {
          const item = document.createXULElement("menuitem");
          item.setAttribute("value", id);
          item.setAttribute("label", id);
          return item;
        }));
      }
      catch (error) {
        show("audiocpp-reader-prefs-failed", { message: error.message });
      }
    };

    document.getElementById("audiocpp-reader-server").addEventListener("change", async () => {
      await loadModels();
      await check();
    });
    models.addEventListener("command", check);
    document.getElementById("audiocpp-reader-options").addEventListener("change", check);
    loadModels();
  }
}
