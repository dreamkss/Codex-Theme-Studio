# 拾色 · Codex 主题工坊

[![CI](https://github.com/dreamkss/Codex-Theme-Studio/actions/workflows/ci.yml/badge.svg)](https://github.com/dreamkss/Codex-Theme-Studio/actions/workflows/ci.yml)

在本机设计 Codex 桌面主题。[下载最新版](https://github.com/dreamkss/Codex-Theme-Studio/releases/latest) 并解压，在浏览器打开 `拾色.html` 就能离线试用，无需安装依赖。插件另提供 `$codex-theme` 入口，方便在会话里按描述生成主题。界面展示的是模拟预览，实际效果以客户端为准。

![拾色编辑器，暮色群山](预览.png)

## 快速上手

1. 打开 [拾色.html](拾色.html)，选下方的预设，或粘贴以前从 Codex 复制的主题码。点方案名可以重命名。
2. 切换「首页 / 对话」查看输入框、消息背景和代码差异。点色块选色，或直接输入六位色值。对比度提示按纯色背景与正文计算，壁纸可能影响实际可读性。
3. 「壁纸」支持拖入 JPG、PNG、WebP 和从壁纸提取配色。「质感」能调模糊、圆角和侧栏、消息、输入框的透明度。编辑可以撤销或重做。
4. 点「导出主题」选择下方的格式。「保存方案」仅在当前浏览器本地保存，换电脑或移动文件前请下载完整的 JSON 方案。

| 想要的效果 | 导出和应用 |
| --- | --- |
| 配色、字体、代码差异标记、对比度、侧栏选项 | 选「原生主题」，复制主题码。在 Codex 的「设置 → 外观」找到对应的深色或浅色主题，选择「导入」并粘贴。[Codex 外观设置说明](https://learn.chatgpt.com/docs/reference/settings) |
| 图片背景、透明度、模糊、圆角和字号 | 选「Dream Skin 壁纸包」，下载 ZIP，保留压缩格式，在单独的管理器中导入。自定义字体与语义色需要另行导入原生主题。 |
| 保留可编辑的全部参数和图片 | 选「备份方案」，得到 `.palette.json`。以后在「导入主题或方案」中选这个文件。 |

可直接使用 [六套原生主题码](预设/原生主题/) 或 [六套壁纸包](预设/壁纸主题/)。深色方案为暮色群山、极光之夜、深海月光，浅色方案为青岚山水、奶油沙丘、樱花信笺。字体需本机已安装。

**建议先备份原主题。** 导入前在 Codex 中复制当前主题码，另存为 TXT。要恢复时重新导入备份。如果启用了 Dream Skin，请先在该管理器中停用效果。卸载拾色插件不会自动改变已经应用的主题。

## 在 Codex 里调用

任选一处长期保留的项目目录。在该目录中运行以下命令，使用 Codex CLI 注册本地插件源并启用插件。已在 Linux 的 Codex CLI 0.177.3 隔离配置下验证。

```sh
sh ./安装插件.sh
```

这一步只为当前 Codex 用户添加 `palette-local` 和 `codex-palette`，不会自动应用主题。打开新会话后可以这样说。

> 用 $codex-theme 做一套深蓝底、薄荷色强调的主题，给我可编辑预览和主题码。

> 用 $codex-theme 打开拾色编辑器，我想自己换图。

卸载插件并移除这一项本地来源时，依次运行以下命令。

```sh
codex plugin remove codex-palette@palette-local
codex plugin marketplace remove palette-local
```

## 隐私和兼容性

- 本地编辑器无网络依赖，不读取会话、令牌或客户端配置。图片会在浏览器本地转换成 JPEG。含自选壁纸的方案、壁纸包及个性化 HTML 可能包含私人图片。原生主题码不含壁纸。
- 拾色通过可导入文件提供样式，不改动客户端程序。原生主题使用 [codex-theme-v1 社区格式](https://github.com/daeshawnballard/dexthemes/blob/main/content/reference/codex-theme-format.md)，客户端版本升级可能影响导入。每个主题码只对应一种明暗模式。
- Dream Skin 是可选的外置管理器。此处的 ZIP 是给本机 v1.5.26 Linux 适配版使用的三文件本地主题包。管理器应用效果会使用本机调试接口。拾色不会启动它或开启调试。只用原生主题时无需管理器。

## 源码和测试

构建与命令行工具需要 Node.js 20 或更新版本。插件采用 [OpenAI 插件目录结构](https://developers.openai.com/plugins/build/plugins)。修改 `src/` 或共享主题模块后，重新构建即可更新单文件编辑器和原生主题码。

```sh
node build.mjs
node --test tests/core.test.mjs
node plugins/codex-palette/skills/codex-theme/scripts/theme.mjs --help
```

可选的浏览器测试需要本地 Playwright 与 Chromium。运行 `node tests/browser.cjs` 可用离线浏览器验证编辑、保存、导入、下载、图片取色和响应式布局。可设置 `CHROME_BIN` 指定 Chromium 路径，`OUT` 指定专门的现有测试目录。测试生成的图片和 ZIP 会写入该目录。内置壁纸由 `src/landscapes.js` 在浏览器内绘制。

![青岚山水对话预览](对话预览.png)
