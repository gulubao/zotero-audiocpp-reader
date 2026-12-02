# 安装

本指南从一台没有为本项目安装任何东西的电脑开始, 分三步:

1. 安装构建工具 [`uv`](https://docs.astral.sh/uv/)。
2. 构建插件文件 (`.xpi`)。
3. 在 Zotero 中安装插件。

插件还需要一个运行中的 audio.cpp 服务, 见本节末尾。下文的 `/absolute/path/to/zotero-audiocpp-reader` 请替换为本项目的实际目录, 例如 `/home/alice/Documents/tools/zotero-audiocpp-reader`。使用绝对路径时, 命令在任何当前目录下都能运行。

## 1. 安装 uv

- Linux 与 macOS:

  ```bash
  curl -LsSf https://astral.sh/uv/install.sh | sh
  ```

- Windows (PowerShell):

  ```powershell
  powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
  ```

打开一个新终端, 检查:

```bash
uv --version
```

## 2. 构建插件

### 2a. 用 `uv sync` 的标准方式

`pyproject.toml` 描述构建环境; 构建脚本只用 Python 标准库, 没有需要下载的依赖。

```bash
uv sync --project /absolute/path/to/zotero-audiocpp-reader
```

```bash
uv run --project /absolute/path/to/zotero-audiocpp-reader python /absolute/path/to/zotero-audiocpp-reader/scripts/build.py
```

第二条命令输出它写出的文件:

```
Built /absolute/path/to/zotero-audiocpp-reader/build/zotero-audiocpp-reader-0.1.0.xpi
Wrote /absolute/path/to/zotero-audiocpp-reader/build/update.json
```

### 2b. 不用 `uv sync` 的手动方式

1. 安装一个由 uv 管理的 Python (3.10 或更高版本均可):

   ```bash
   uv python install 3.12
   ```

2. 在项目目录内创建虚拟环境 `.venv`:

   ```bash
   uv venv --python 3.12 /absolute/path/to/zotero-audiocpp-reader/.venv
   ```

3. 激活它 (Linux 与 macOS; Windows 上运行 `\absolute\path\to\zotero-audiocpp-reader\.venv\Scripts\activate`):

   ```bash
   source /absolute/path/to/zotero-audiocpp-reader/.venv/bin/activate
   ```

4. 构建:

   ```bash
   python /absolute/path/to/zotero-audiocpp-reader/scripts/build.py
   ```

## 3. 在 Zotero 中安装插件

1. Zotero 菜单 **Tools (工具) → Plugins (插件)**。
2. 点击右上角齿轮图标 → **Install Plugin From File… (从文件安装插件)**, 选择 `build/zotero-audiocpp-reader-<版本号>.xpi`。
3. 插件立即生效, 无需重启 Zotero。

## audio.cpp 服务

插件连接一个运行中的 `audiocpp_server`。它须以 `--mode streaming` 启动 (否则服务不能边生成边返回音频), 并至少加载一个文本转语音模型。例如加载 Ming-3.0-tts-0.5B:

```bash
audiocpp_server --backend vulkan --host 127.0.0.1 --port 8080 --family ming3_tts --model-id ming --mode streaming \
  --model /absolute/path/to/ming-3.0-tts-0.5b-q8_0.gguf
```

下载与后端选择见 audio.cpp 的说明: <https://github.com/0xShug0/audio.cpp>。检查服务是否可用:

```bash
curl http://127.0.0.1:8080/v1/models
```
