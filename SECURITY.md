# Security Policy

## API Keys

Do not put API keys in repository files, issues, screenshots, or logs.

This extension stores the compact-listing key with VS Code SecretStorage. The
OAI2LMApi provider key is handled by OAI2LMApi itself.

If a key is accidentally shared, revoke or rotate it from the provider dashboard.

## Reporting

For security-sensitive issues, avoid posting secrets in public issues. Open a
minimal issue describing the affected workflow without including credentials.
