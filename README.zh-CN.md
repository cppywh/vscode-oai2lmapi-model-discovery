# VS Code OAI2LMApi 模型查找

[English README](./README.md) | [快速部署卡片](./index.md)
| [像素风网站](https://cppywh.github.io/vscode-oai2lmapi-model-discovery/)

这是一个用于 OAI2LMApi 的 VS Code 伴生扩展。它可以快速配置
OpenAI 兼容 API / 中转站地址，刷新模型，并用“一行一个模型名”的清爽格式查看
可用模型 ID。

适用场景包括：API 中转站、模型网关、类 OpenRouter 服务、本地
OpenAI-compatible 服务，以及任何暴露 `/v1/models` 的接口。

## 让 AI 帮你部署

现在很多人不会手动部署小工具，而是把任务交给 VS Code 里的 AI 助手。可以直接复制下面这段：

```text
你正在帮我安装一个 VS Code 伴生扩展。

目标：
从下面这个仓库安装 VS Code OAI2LMApi Model Discovery：
https://github.com/cppywh/vscode-oai2lmapi-model-discovery

步骤：
1. 检查 VS Code 已安装，并确认 `code` 命令可用。
2. 安装 OAI2LMApi：
   code --install-extension oai2lmapi.oai2lmapi
3. 克隆仓库。
4. 运行：
   powershell -ExecutionPolicy Bypass -File .\scripts\install-local.ps1
5. 提醒我重载 VS Code：
   Ctrl+Shift+P -> Developer: Reload Window
6. 告诉我使用：
   Ctrl+Alt+Shift+M  设置并刷新
   Ctrl+Alt+Shift+L  查询模型 ID

安全要求：
不要把 API key 写入任何文件。
只使用 VS Code SecretStorage 弹窗保存 key。
```

## 功能

- 从弹窗配置 `oai2lmapi.apiEndpoint`。
- 调用 OAI2LMApi 自带的模型刷新命令。
- 直接请求 `/v1/models`，输出清爽模型 ID 列表。
- 用 VS Code SecretStorage 保存“模型列表查询”用 API key。
- 使用不容易误触的快捷键：
  - `Ctrl+Alt+Shift+M`
  - `Ctrl+Alt+Shift+L`

这个项目不替代 OAI2LMApi，只是围绕它做了一个轻量快捷入口。

## 依赖

- VS Code `1.107.0` 或更新版本
- OAI2LMApi 扩展：

```powershell
code --install-extension oai2lmapi.oai2lmapi
```

- 一个支持下列接口的 OpenAI 兼容 endpoint：

```text
/v1/models
/v1/chat/completions
```

## 快速安装

克隆仓库：

```powershell
git clone https://github.com/cppywh/vscode-oai2lmapi-model-discovery.git
cd vscode-oai2lmapi-model-discovery
```

本地安装：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-local.ps1
```

重载 VS Code：

```text
Ctrl+Shift+P
Developer: Reload Window
```

## 快捷键

只注册 Shift 版本，避免和系统/输入法/其他插件冲突。

| 快捷键 | 命令 |
| --- | --- |
| `Ctrl+Alt+Shift+M` | `OAI2LMApi Model Discovery: Setup And Refresh` |
| `Ctrl+Alt+Shift+L` | `OAI2LMApi Model Discovery: List Model Names` |

## 命令

| 命令 | 作用 |
| --- | --- |
| `OAI2LMApi Model Discovery: Setup And Refresh` | 确认 endpoint，可选设置 OAI2LMApi API key，并刷新模型 |
| `OAI2LMApi Model Discovery: Configure Endpoint` | 写入 `oai2lmapi.apiEndpoint` |
| `OAI2LMApi Model Discovery: Refresh Models` | 调用 OAI2LMApi 自带刷新命令 |
| `OAI2LMApi Model Discovery: List Model Names` | 确认 endpoint，选择 key 行为，输出模型 ID |
| `OAI2LMApi Model Discovery: Set Listing API Key` | 保存模型列表查询用 API key |
| `OAI2LMApi Model Discovery: Clear Listing API Key` | 清除模型列表查询用 API key |

## 查看模型名

按：

```text
Ctrl+Alt+Shift+L
```

然后：

1. 确认或替换 API base URL
2. 如果已有 key，选择 `Use existing API key` 或 `Replace API key`
3. 如果没有 key，粘贴 API key
4. 查看：

```text
Output > OAI2LMApi Model Discovery
```

输出示例：

```text
14 models from https://example.com/v1

deepseek-v4-flash
deepseek-v4-pro
glm-5.2
grok-4
```

OAI2LMApi 自己的输出通道可能仍然有很长的 `ModelsDev` 元数据日志。只想看模型名时，
请看 `Output > OAI2LMApi Model Discovery`。

## Endpoint 说明

你可以输入：

```text
https://example.com
```

也可以输入：

```text
https://example.com/v1
```

扩展会自动规范化为以 `/v1` 结尾。

## 安全说明

- 不要提交 API key。
- OAI2LMApi 自身的 API key 仍由 OAI2LMApi 管理。
- 模型列表查询用 key 保存在本扩展的 VS Code SecretStorage 中。
- 扩展不会把 key 写进仓库文件。

如果 key 出现在截图、issue、shell 历史或日志里，请去服务商后台撤销或轮换。

## 排错

如果命令不出现：

```text
Ctrl+Shift+P
Developer: Reload Window
```

如果快捷键没反应，先从命令面板运行：

```text
OAI2LMApi Model Discovery: List Model Names
```

如果 `/models` 请求失败，先用 PowerShell 验证：

```powershell
$env:API_KEY = Read-Host "API key"
curl.exe -s "https://example.com/v1/models" `
  -H "Authorization: Bearer $env:API_KEY"
```

## 开发

语法检查：

```powershell
npm run check
```

本地安装：

```powershell
npm run install:local
```

## License

MIT
