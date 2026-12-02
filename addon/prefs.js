// The audio.cpp server (audiocpp_server --host/--port), without a trailing slash.
pref("extensions.zotero-audiocpp-reader.server", "http://127.0.0.1:8080");
// The model id as listed by the server's /v1/models (audiocpp_server --model-id).
pref("extensions.zotero-audiocpp-reader.model", "ming");
// The model's request options (a JSON object), sent as the request's "options" field. The default selects the
// built-in US English female voice of Ming-3.0-tts.
pref("extensions.zotero-audiocpp-reader.options", "{\"template_name\":\"ip\",\"voice_id\":\"US_Emma\"}");
// The sample rate of the model's audio in Hz. The settings pane measures it whenever the model or its options change,
// because the streamed raw audio carries no header. 44100 is the rate of Ming-3.0-tts.
pref("extensions.zotero-audiocpp-reader.sampleRate", 44100);
