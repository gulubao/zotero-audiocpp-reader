/* Adds the plugin's commands to the Zotero reader (PDF, EPUB and web snapshots):
 *  - "Read aloud with audio.cpp": a button in the popup that appears when text is selected, and an item in the
 *    context menu opened by right-clicking the document while text is selected;
 *  - "Stop audio.cpp reading": an item in that context menu while a reading plays.
 * Zotero removes listeners registered with a plugin ID when that plugin shuts down. */
class ReaderIntegration {
  constructor({ pluginID, string, isReading, onRead, onStop }) {
    this._pluginID = pluginID;
    this._string = string;
    this._isReading = isReading;
    this._onRead = onRead;
    this._onStop = onStop;
  }

  register() {
    Zotero.Reader.registerEventListener("renderTextSelectionPopup", event => this._renderSelectionPopup(event), this._pluginID);
    Zotero.Reader.registerEventListener("createViewContextMenu", event => this._createViewContextMenu(event), this._pluginID);
  }

  _renderSelectionPopup({ doc, params, append }) {
    const text = params.annotation.text;
    const button = doc.createElement("button");
    // The same classes as the reader's own "Add to Note" button in this popup.
    button.className = "toolbar-button wide-button";
    button.textContent = this._string("audiocpp-reader-read");
    button.addEventListener("click", () => this._onRead(text));
    append(button);
  }

  _createViewContextMenu({ reader, append }) {
    const text = ReaderIntegration._selectedText(reader);
    // Zotero builds the menu item with toggleAttribute("disabled", item.disabled), which toggles the attribute
    // on when `disabled` is undefined, so it must be an explicit false.
    if (text) append({ label: this._string("audiocpp-reader-read"), disabled: false, onCommand: () => this._onRead(text) });
    if (this._isReading()) append({ label: this._string("audiocpp-reader-stop"), disabled: false, onCommand: () => this._onStop() });
  }

  /** The reader keeps the current text selection as the state behind its selection popup (null when nothing is
   *  selected); `primary` tells which of the two split views has focus. The reader API offers no public getter. */
  static _selectedText(reader) {
    const state = reader._internalReader._state;
    return (state.primary ? state.primaryViewSelectionPopup : state.secondaryViewSelectionPopup)?.annotation?.text;
  }
}
