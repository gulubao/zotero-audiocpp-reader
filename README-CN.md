# Zotero → audio.cpp 朗读

[English README](README.md)

这是一个 Zotero 插件: 在 Zotero 阅读器中选中文字 (按 PDF 编写; EPUB 与网页快照尚未实测), 点击 **用 audio.cpp 朗读**, 插件把文字发送给本机的 [audio.cpp](https://github.com/0xShug0/audio.cpp) 服务 (`audiocpp_server`), 并在服务生成音频的同时播放。默认模型是 Ming-3.0-tts-0.5B, 默认音色是其内置美式英语女声 `US_Emma`。

- **用 audio.cpp 朗读**: 选中文字后出现的浮窗按钮; 也可右击选区选择同名菜单项。再次朗读会先停止当前朗读。
- **停止 audio.cpp 朗读**: 朗读进行中时, 右击阅读器出现该菜单项。
- **设置**: Zotero 的 **编辑 → 设置 → audio.cpp 朗读**, 可改服务地址、从服务的模型列表中选择文本转语音模型、填写该模型的请求选项。

## 工作原理

```
Zotero 阅读器选区 ──▶ 插件 ──POST /v1/audio/speech──▶ audiocpp_server (本机)
                        ◀── 16 位单声道 PCM (Pulse-Code Modulation, 脉冲编码调制) 音频流 ──
                        └─▶ Web Audio API (网页音频接口) 逐块排队播放
```

1. 请求体为 `{"model": <模型>, "input": <选中文字>, "response_format": "pcm", "stream_format": "audio", "options": <请求选项>}`。插件不发送 `instructions` 与 `speed` 字段, Ming 不接受这两个字段。
2. 服务边生成边返回不带文件头的原始 PCM, 插件把收到的每一块转成音频缓冲区, 紧接上一块排队播放。
3. 原始 PCM 不含采样率。设置面板在服务地址、模型或请求选项改变时, 用该设置合成一句 "Hello." 的 WAV 文件, 从文件头读出采样率并保存。

## 环境要求

| 组件 | 要求 |
|---|---|
| Zotero | 8、9、10 或 11 |
| audio.cpp | 运行中的 `audiocpp_server`, 至少加载一个文本转语音模型, 且以 `--mode streaming` 启动 |
| 构建插件 | [`uv`](https://docs.astral.sh/uv/) 与 Python 3.10 或更高版本 (只用标准库) |

## 发布与自动更新

每次 push 到 `main` 都会运行 [.github/workflows/release.yml](.github/workflows/release.yml): 若 `addon/manifest.json` 中的版本号还没有对应的 release, 就用 `scripts/build.py` 构建 `.xpi` 与 `update.json`, 发布为 release `v<版本号>`。Zotero 从最新 release 读取 `update.json`, 因此只要提高 `addon/manifest.json` 的版本号并 push, 已安装的插件就会收到更新。插件可从 [Releases](https://github.com/gulubao/zotero-audiocpp-reader/releases) 下载。

安装见 [INSTALL.md](INSTALL.md), 使用与设置见 [RUN.md](RUN.md)。
