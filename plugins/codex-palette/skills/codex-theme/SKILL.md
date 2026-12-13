---
name: codex-theme
description: 在用户想自定义 Codex 桌面端主题、调整界面颜色与字体、使用拾色主题工坊、导出原生主题码或制作 Codex Dream Skin 壁纸包时使用。适用于 Codex 客户端本身的外观，不用于项目内的网页样式或终端配色。
---

# 拾色 · Codex 主题工坊

资源路径以本文件所在目录为基准。所有处理均在本地完成。

- 想自己动手调色或打开编辑器时，直接给出 `assets/studio.html` 的绝对路径链接，可用浏览器打开。没有 Node.js 也能用。
- 想按描述定制主题时，选用最接近的预设，使用 Node.js 20+ 运行 `scripts/theme.mjs`。把主题码和按需生成的预览文件放到用户工作目录，使用新的文件名，回复附上绝对路径链接。若用户希望只复制主题码，省略两个输出参数，将标准输出原样放进代码块。
- 修改已有主题前，使用用户提供的原生主题码文本文件或拾色 JSON 文件作为 `--input`。不假定客户端当前颜色。读取方案后仅覆盖明确要求修改的项。
- 用 `--check` 检查纯色背景与正文的对比度。低于 4.5 时提示可读性风险。壁纸与透明区域需另看模拟预览。

```bash
node scripts/theme.mjs --list
node scripts/theme.mjs --preset moon --name "薄荷深蓝" --accent '#78E9C4' --mode native --editor /path/to/薄荷深蓝.html --output /path/to/薄荷深蓝.txt
node scripts/theme.mjs --input /path/to/薄荷深蓝.txt --check
node scripts/theme.mjs --help
```

原生主题用 Codex 的「设置 → 外观」导入对应深浅模式的主题码。建议先复制旧主题留存。需要壁纸、模糊与面板圆角时，生成 `--mode skin` 的 HTML，指导用户在「导出主题 → Dream Skin 壁纸包」下载 ZIP。导出 ZIP 仅需浏览器，应用 ZIP 需要单独的 Dream Skin 管理器并会使用本机调试接口。自选壁纸会包含在方案和个性化 HTML 中。

不要自动启动管理器、开启调试、改写客户端配置或覆盖原主题。清楚区分导出文件与已经应用到客户端的效果。
