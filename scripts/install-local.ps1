$ErrorActionPreference = "Stop"

$extensionId = "blackcat.vscode-oai2lmapi-model-discovery-0.1.0"
$legacyExtensionId = "blackcat.oai2lmapi-quick-0.1.0"
$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$target = Join-Path $env:USERPROFILE ".vscode\extensions\$extensionId"
$legacyTarget = Join-Path $env:USERPROFILE ".vscode\extensions\$legacyExtensionId"

New-Item -ItemType Directory -Force -Path $target | Out-Null

if (Test-Path $legacyTarget) {
  Remove-Item -LiteralPath $legacyTarget -Recurse -Force
}

$files = @(
  "extension.js",
  "package.json",
  "README.md"
)

foreach ($file in $files) {
  Copy-Item -Path (Join-Path $repoRoot $file) -Destination $target -Force
}

Write-Host "Installed OAI2LMApi Model Discovery to:"
Write-Host $target
Write-Host ""
Write-Host "Reload VS Code:"
Write-Host "  Ctrl+Shift+P -> Developer: Reload Window"
