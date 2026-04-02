# 🐾 xiaoyu - AI 工具聚合平台

> 聚合多个顶级 AI 模型，一个界面，统一体验。

![License](https://img.shields.io/badge/license-MIT-blue)
![Status](https://img.shields.io/badge/status-developing-green)

---

## ✨ 功能特性

- 🤖 **多模型支持** — 豆包、GPT-4o、Claude 3.5、Gemini 2.0，一个界面自由切换
- 🎨 **精美 UI** — 深色主题，仿豆包设计风格，流畅动画
- 💬 **对话记忆** — 支持多轮对话，自动保存历史记录
- 🔐 **隐私优先** — API Key 仅存储在本地 localStorage，不上传任何数据
- 📱 **响应式** — 支持桌面端和移动端
- ⚙️ **灵活配置** — 每个模型支持自定义 API 地址（支持代理/中转）

---

## 🚀 快速开始

### 方式一：直接在浏览器打开

```bash
# 克隆项目
git clone https://github.com/Yuluo7167/xiaoyu.git
cd xiaoyu

# 用浏览器打开 index.html
# Windows:
start index.html
# macOS:
open index.html
# Linux:
xdg-open index.html
```

### 方式二：本地服务器

```bash
# Python
python -m http.server 8080

# Node.js
npx serve .

# 然后访问 http://localhost:8080
```

---

## 🔑 配置 API Key

1. 点击左侧 **⚙️ 设置**
2. 展开想使用的 AI 模型
3. 填入对应的 **API Key**
4. 点击 **💾 保存设置**

### API Key 获取地址

| 模型 | 获取地址 | 说明 |
|------|---------|------|
| 🌟 豆包 | [火山引擎控制台](https://console.volcengine.com/ark) | 免费额度充足，推荐 |
| 🔵 GPT-4o | [OpenAI 平台](https://platform.openai.com/api-keys) | 需付费 |
| 🟠 Claude | [Anthropic 控制台](https://console.anthropic.com/settings/keys) | 需付费 |
| 💎 Gemini | [Google AI Studio](https://aistudio.google.com/app/apikey) | 有免费额度 |

> 💡 **提示**：豆包推荐作为首选，免费额度多，中文支持好。

---

## 🏗️ 技术栈

- **前端**：原生 HTML + CSS + JavaScript（零依赖）
- **AI 接口**：OpenAI 兼容 API / Anthropic API / Gemini API
- **存储**：localStorage（本地持久化）
- **字体**：Inter（Google Fonts）

---

## 📁 项目结构

```
xiaoyu/
├── index.html   # 主页面
├── styles.css   # 样式文件
├── app.js      # 核心逻辑
└── README.md   # 项目说明
```

---

## 🌐 支持的模型

| 模型 | API 类型 | 模型 ID |
|------|---------|---------|
| 🌟 豆包 | OpenAI 兼容 | `doubao-pro-32k` |
| 🔵 GPT-4o | OpenAI | `gpt-4o` |
| 🟠 Claude 3.5 Sonnet | Anthropic | `claude-3-5-sonnet-20241022` |
| 💎 Gemini 2.0 Flash | Gemini | `gemini-2.0-flash` |

---

## 🔧 自定义 API 地址（代理）

如果你无法直接访问某些 API，可以在设置中填入代理地址：

```
# 示例：OpenAI 代理
https://your-proxy.com/v1

# 示例：火山引擎（豆包）代理
https://your-volc-proxy.com/api/v3
```

---

## 📝 License

MIT © Yuluo7167

---

> 🐾 xiaoyu — 让 AI 更简单。
