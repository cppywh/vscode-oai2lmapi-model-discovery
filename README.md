# VS Code OAI2LMApi Model Discovery

[中文说明](./README.zh-CN.md) | [Quick deployment card](./index.md)

A VS Code companion extension for OAI2LMApi. It helps you quickly configure
OpenAI-compatible API endpoints, refresh models, and list available model IDs in
a clean one-model-per-line output.

It is useful for API gateways, model relays, OpenRouter-like endpoints, local
OpenAI-compatible servers, and any service that exposes `/v1/models`.

## Features

- Configure `oai2lmapi.apiEndpoint` from a prompt.
- Trigger OAI2LMApi's model refresh command.
- Query `/v1/models` directly and print compact model IDs.
- Store the compact-listing API key in VS Code SecretStorage.
- Use conflict-resistant shortcuts:
  - `Ctrl+Alt+Shift+M`
  - `Ctrl+Alt+Shift+L`

This project does not replace OAI2LMApi. It is a small helper around it.

## Requirements

- VS Code `1.107.0` or newer
- OAI2LMApi extension:

```powershell
code --install-extension oai2lmapi.oai2lmapi
```

- An OpenAI-compatible endpoint that supports:

```text
/v1/models
/v1/chat/completions
```

## Quick Install

Clone this repository:

```powershell
git clone https://github.com/cppywh/vscode-oai2lmapi-model-discovery.git
cd vscode-oai2lmapi-model-discovery
```

Install locally:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-local.ps1
```

Reload VS Code:

```text
Ctrl+Shift+P
Developer: Reload Window
```

## Manual Install

Copy these files:

```text
extension.js
package.json
README.md
```

into:

```text
%USERPROFILE%\.vscode\extensions\blackcat.vscode-oai2lmapi-model-discovery-0.1.0
```

Then reload VS Code.

## Shortcuts

Only Shift variants are registered to avoid accidental conflicts.

| Shortcut | Command |
| --- | --- |
| `Ctrl+Alt+Shift+M` | `OAI2LMApi Model Discovery: Setup And Refresh` |
| `Ctrl+Alt+Shift+L` | `OAI2LMApi Model Discovery: List Model Names` |

## Commands

| Command | What it does |
| --- | --- |
| `OAI2LMApi Model Discovery: Setup And Refresh` | Confirm endpoint, optionally set OAI2LMApi API key, refresh models |
| `OAI2LMApi Model Discovery: Configure Endpoint` | Write `oai2lmapi.apiEndpoint` |
| `OAI2LMApi Model Discovery: Refresh Models` | Call OAI2LMApi's own refresh command |
| `OAI2LMApi Model Discovery: List Model Names` | Confirm endpoint, choose API key behavior, print compact model IDs |
| `OAI2LMApi Model Discovery: Set Listing API Key` | Save compact-listing key in this extension's SecretStorage |
| `OAI2LMApi Model Discovery: Clear Listing API Key` | Remove compact-listing key |

## Compact Model List Workflow

Press:

```text
Ctrl+Alt+Shift+L
```

Then:

1. confirm or replace the API base URL
2. choose `Use existing API key` or `Replace API key`
3. if no key exists, paste your API key
4. open:

```text
Output > OAI2LMApi Model Discovery
```

Example output:

```text
14 models from https://example.com/v1

deepseek-v4-flash
deepseek-v4-pro
glm-5.2
grok-4
```

OAI2LMApi's own output channel may still contain verbose `ModelsDev` metadata
logs. Use `Output > OAI2LMApi Model Discovery` when you only want model names.

## Endpoint Notes

You can enter either:

```text
https://example.com
```

or:

```text
https://example.com/v1
```

The extension normalizes the endpoint to end with `/v1`.

## Security Notes

- Do not commit API keys.
- OAI2LMApi's own API key is handled by OAI2LMApi.
- The compact-listing key is stored in this extension's VS Code SecretStorage.
- No key is written into this repository's files by the extension.

If a key is exposed in screenshots, issues, shell history, or logs, revoke or
rotate it from your API provider dashboard.

## Troubleshooting

If commands do not appear:

```text
Ctrl+Shift+P
Developer: Reload Window
```

If the shortcut does nothing, run the command from the Command Palette first:

```text
OAI2LMApi Model Discovery: List Model Names
```

If `/models` fails, verify your endpoint in PowerShell:

```powershell
$env:API_KEY = Read-Host "API key"
curl.exe -s "https://example.com/v1/models" `
  -H "Authorization: Bearer $env:API_KEY"
```

## Development

Syntax check:

```powershell
npm run check
```

Local install:

```powershell
npm run install:local
```

## License

MIT
