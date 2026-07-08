# OAI2LMApi Model Discovery Deployment Card

This is the short copy-paste guide for installing the extension locally.

## 1. Install dependency

```powershell
code --install-extension oai2lmapi.oai2lmapi
```

## 2. Install this companion extension

From the cloned repository:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-local.ps1
```

## 3. Reload VS Code

```text
Ctrl+Shift+P
Developer: Reload Window
```

## 4. Use it

```text
Ctrl+Alt+Shift+M  setup endpoint and refresh OAI2LMApi
Ctrl+Alt+Shift+L  list clean model names
```

Read compact results from:

```text
Output > OAI2LMApi Model Discovery
```

Never paste API keys into files committed to Git.
