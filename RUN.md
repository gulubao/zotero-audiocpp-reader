# 使用与设置

先完成 [INSTALL.md](INSTALL.md): 插件已安装在 Zotero 中, audio.cpp 服务正在运行。

## 朗读选中的文字

1. 在 Zotero 阅读器中打开 PDF (EPUB 与网页快照尚未实测), 选中要朗读的文字。
2. 点击选区浮窗中的 **用 audio.cpp 朗读**, 或右击选区选择同名菜单项。
3. 服务开始生成后约 0.1–0.5 秒开始出声 (Ming-3.0-tts, RTX 4070 Ti, Vulkan 后端实测), 之后边生成边播放。
4. 朗读中选中别处再次朗读, 当前朗读立即停止, 新的朗读开始。要直接停止, 右击阅读器选择 **停止 audio.cpp 朗读**。

朗读失败时 (例如服务未运行, 或模型拒绝了请求选项), Zotero 右下角显示一条红色通知, 附服务返回的错误信息, 20 秒后自动关闭。

## 设置

Zotero 的 **编辑 → 设置 → audio.cpp 朗读**:

| 设置项 | 含义 | 默认值 |
|---|---|---|
| audio.cpp 服务地址 | `audiocpp_server` 的地址, 末尾不加斜杠 | `http://127.0.0.1:8080` |
| 语音合成模型 | 下拉列表来自服务 `/v1/models` 中 `task` 为 `tts` 的模型, 值为启动服务时的 `--model-id` | `ming` |
| 请求选项 | JSON 对象, 原样作为请求的 `options` 字段; 可用的键因模型而异 | `{"template_name":"ip","voice_id":"US_Emma"}` |

- 改动服务地址、模型或请求选项 (请求选项在文本框失去焦点时生效) 后, 面板下方会显示检查结果: 设置可用时显示该模型的采样率, 不可用时显示服务返回的错误。换模型时通常要同时改请求选项, 因为别的模型不认识 Ming 的选项; 不需要选项时填 `{}`。
- Ming-3.0-tts 的内置英文音色 (`template_name` 为 `ip`): 女声 `US_Emma` (美式)、`UK_Charlotte` (英式), 男声 `US_James`、`UK_George`。声音设计、声音克隆等其他选项见 <https://github.com/0xShug0/audio.cpp/blob/main/docs/models/ming3_tts.md>。
- 设置也可在 Zotero 的 **设置 → 高级 → 配置编辑器** 中修改, 键名为 `extensions.zotero-audiocpp-reader.server`、`.model`、`.options`、`.sampleRate`。直接改 `.model` 或 `.options` 时, 须同时把 `.sampleRate` 改为该模型的采样率, 否则音调与语速会错。
