/* Zotero bootstrap entry points (Zotero 8 – 11). The plugin's classes are loaded into this scope in dependency order. */
const SCRIPTS = [
  "content/audiocpp-server.js",
  "content/pcm-stream-player.js",
  "content/reader-integration.js",
  "content/preferences-pane.js",
  "content/audiocpp-reader.js",
];

async function startup({ id, rootURI }) {
  // Disabling and re-enabling the plugin reuses this scope, where the classes are already declared; declaring a
  // class again would throw a redeclaration SyntaxError. An upgrade or reinstall gets a fresh scope.
  if (typeof AudioCppReader === "undefined") {
    // Plugins are loaded from jar:file: URIs, which the script loader otherwise refuses (Mozilla bug 1974213).
    for (const script of SCRIPTS) Services.scriptloader.loadSubScriptWithOptions(rootURI + script, { allowUnsafeURL: true });
  }
  // The settings pane's inline onload handler runs in the settings window, which reaches the plugin through Zotero.
  Zotero.AudioCppReader = new AudioCppReader({ id, rootURI });
  await Zotero.AudioCppReader.startup();
}

function shutdown(_data, reason) {
  if (reason === APP_SHUTDOWN) return;
  Zotero.AudioCppReader.shutdown();
  delete Zotero.AudioCppReader;
}

function install() {}

function uninstall() {}
