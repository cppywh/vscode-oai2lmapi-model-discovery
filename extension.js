const vscode = require("vscode");

const BRIDGE_EXTENSION_ID = "oai2lmapi.oai2lmapi";
const BRIDGE_CONFIG_SECTION = "oai2lmapi";
const DEFAULT_ENDPOINT = "https://api.openai.com/v1";
const LISTING_API_KEY_SECRET = "oai2lmapiQuick.listingApiKey";
const EXTENSION_DISPLAY_NAME = "OAI2LMApi Model Discovery";
const QUICK_OUTPUT_CHANNEL = "OAI2LMApi Model Discovery";

let outputChannel;

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand(
      "oai2lmapiQuick.setupAndRefresh",
      () => setupAndRefresh(context),
    ),
    vscode.commands.registerCommand(
      "oai2lmapiQuick.configureEndpoint",
      configureEndpoint,
    ),
    vscode.commands.registerCommand(
      "oai2lmapiQuick.refreshModels",
      () => refreshModels(context),
    ),
    vscode.commands.registerCommand(
      "oai2lmapiQuick.listModelNames",
      () =>
        listModelNames(context, {
          chooseExistingKey: true,
          confirmEndpoint: true,
          promptForKey: true,
        }),
    ),
    vscode.commands.registerCommand(
      "oai2lmapiQuick.setListingApiKey",
      () => setListingApiKey(context),
    ),
    vscode.commands.registerCommand(
      "oai2lmapiQuick.clearListingApiKey",
      () => clearListingApiKey(context),
    ),
  );
}

function deactivate() {}

async function setupAndRefresh(context) {
  try {
    await ensureBridgeExtension();

    const endpoint = await configureEndpoint();
    if (!endpoint) {
      return;
    }

    const keyChoice = await vscode.window.showQuickPick(
      [
        {
          label: "Set or replace API key",
          description: "Recommended for first setup or provider switch",
          value: "set",
        },
        {
          label: "Use existing API key",
          description: "Skip the key prompt and refresh directly",
          value: "skip",
        },
      ],
      {
        title: EXTENSION_DISPLAY_NAME,
        placeHolder: "Choose how to handle the API key",
        ignoreFocusOut: true,
      },
    );

    if (!keyChoice) {
      return;
    }

    if (keyChoice.value === "set") {
      await vscode.commands.executeCommand("oai2lmapi.setApiKey");
    }

    await refreshModels(context);
  } catch (error) {
    showError("Setup failed", error);
  }
}

async function configureEndpoint() {
  try {
    const config = vscode.workspace.getConfiguration(BRIDGE_CONFIG_SECTION);
    const currentEndpoint = config.get("apiEndpoint", DEFAULT_ENDPOINT);

    const input = await vscode.window.showInputBox({
      title: EXTENSION_DISPLAY_NAME,
      prompt: "OpenAI-compatible API base URL",
      placeHolder: DEFAULT_ENDPOINT,
      value: currentEndpoint || DEFAULT_ENDPOINT,
      ignoreFocusOut: true,
      validateInput(value) {
        if (!value || !value.trim()) {
          return "Endpoint is required.";
        }
        try {
          const url = new URL(normalizeEndpoint(value));
          if (url.protocol !== "http:" && url.protocol !== "https:") {
            return "Endpoint must start with http:// or https://.";
          }
        } catch {
          return "Endpoint must be a valid URL.";
        }
        return undefined;
      },
    });

    if (input === undefined) {
      return undefined;
    }

    const endpoint = normalizeEndpoint(input);

    await config.update(
      "apiEndpoint",
      endpoint,
      vscode.ConfigurationTarget.Global,
    );
    await config.update(
      "autoLoadModels",
      true,
      vscode.ConfigurationTarget.Global,
    );
    await config.update(
      "showModelsWithoutToolCalling",
      true,
      vscode.ConfigurationTarget.Global,
    );

    vscode.window.setStatusBarMessage(
      `OAI2LMApi endpoint: ${endpoint}`,
      5000,
    );

    return endpoint;
  } catch (error) {
    showError("Endpoint configuration failed", error);
    return undefined;
  }
}

async function refreshModels(context) {
  try {
    await ensureBridgeExtension();

    await vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: `${EXTENSION_DISPLAY_NAME}: refreshing models`,
        cancellable: false,
      },
      async () => {
        await vscode.commands.executeCommand("oai2lmapi.refreshModels");
      },
    );

    await revealOutputPanel();
    await listModelNames(context, { promptForKey: false, silentNoKey: true });
    await vscode.window.showInformationMessage(
      "OAI2LMApi refresh triggered. For compact names, run OAI2LMApi Model Discovery: List Model Names.",
    );
  } catch (error) {
    showError("Refresh failed", error);
  }
}

async function listModelNames(context, options = {}) {
  const {
    chooseExistingKey = false,
    confirmEndpoint = false,
    promptForKey = true,
    silentNoKey = false,
  } = options;

  try {
    const endpoint = confirmEndpoint
      ? await configureEndpoint()
      : getConfiguredEndpoint();
    if (!endpoint) {
      return;
    }

    const apiKey = await getListingApiKey(context, {
      chooseExistingKey,
      promptForKey,
    });

    if (!apiKey) {
      if (!silentNoKey) {
        vscode.window.showInformationMessage(
          `${EXTENSION_DISPLAY_NAME}: listing API key is not set.`,
        );
      }
      return;
    }

    const names = await vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: `${EXTENSION_DISPLAY_NAME}: listing model names`,
        cancellable: false,
      },
      () => fetchModelNames(endpoint, apiKey),
    );

    writeModelNames(endpoint, names);
    getOutputChannel().show(true);
  } catch (error) {
    showError("List model names failed", error);
  }
}

async function setListingApiKey(context) {
  const apiKey = await promptForListingApiKey();
  if (!apiKey) {
    return undefined;
  }

  await context.secrets.store(LISTING_API_KEY_SECRET, apiKey);
  vscode.window.showInformationMessage(
    `${EXTENSION_DISPLAY_NAME}: listing API key saved securely.`,
  );
  return apiKey;
}

async function clearListingApiKey(context) {
  const choice = await vscode.window.showWarningMessage(
    `Clear the ${EXTENSION_DISPLAY_NAME} listing API key?`,
    { modal: true },
    "Clear",
  );

  if (choice !== "Clear") {
    return;
  }

  await context.secrets.delete(LISTING_API_KEY_SECRET);
  vscode.window.showInformationMessage(
    `${EXTENSION_DISPLAY_NAME}: listing API key cleared.`,
  );
}

async function getListingApiKey(context, options = {}) {
  const { chooseExistingKey = false, promptForKey = true } = options;
  const saved = await context.secrets.get(LISTING_API_KEY_SECRET);
  if (saved) {
    if (chooseExistingKey) {
      const choice = await vscode.window.showQuickPick(
        [
          {
            label: "Use existing API key",
            description: "Query models with the saved key",
            value: "existing",
          },
          {
            label: "Replace API key",
            description: "Enter and save a new key before querying",
            value: "replace",
          },
        ],
        {
          title: EXTENSION_DISPLAY_NAME,
          placeHolder: "Choose API key behavior for compact listing",
          ignoreFocusOut: true,
        },
      );

      if (!choice) {
        return undefined;
      }

      if (choice.value === "replace") {
        return setListingApiKey(context);
      }
    }

    return saved;
  }

  if (!promptForKey) {
    return undefined;
  }

  return setListingApiKey(context);
}

async function promptForListingApiKey() {
  return vscode.window.showInputBox({
    title: EXTENSION_DISPLAY_NAME,
    prompt: "API key for compact model-name listing",
    placeHolder: "sk-...",
    password: true,
    ignoreFocusOut: true,
    validateInput(value) {
      if (!value || !value.trim()) {
        return "API key is required.";
      }
      return undefined;
    },
  });
}

function getConfiguredEndpoint() {
  const config = vscode.workspace.getConfiguration(BRIDGE_CONFIG_SECTION);
  const endpoint = config.get("apiEndpoint", DEFAULT_ENDPOINT);
  return normalizeEndpoint(endpoint || DEFAULT_ENDPOINT);
}

async function fetchModelNames(endpoint, apiKey) {
  const response = await fetch(`${endpoint}/models`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `GET ${endpoint}/models failed: ${response.status} ${response.statusText} ${body}`,
    );
  }

  const payload = await response.json();
  const data = Array.isArray(payload.data) ? payload.data : [];

  return data
    .map((model) => model && model.id)
    .filter((id) => typeof id === "string" && id.trim().length > 0)
    .sort((a, b) => a.localeCompare(b));
}

function writeModelNames(endpoint, names) {
  const channel = getOutputChannel();
  channel.clear();
  channel.appendLine(`${names.length} models from ${endpoint}`);
  channel.appendLine("");

  for (const name of names) {
    channel.appendLine(name);
  }
}

function getOutputChannel() {
  if (!outputChannel) {
    outputChannel = vscode.window.createOutputChannel(QUICK_OUTPUT_CHANNEL);
  }
  return outputChannel;
}

async function ensureBridgeExtension() {
  const extension = vscode.extensions.getExtension(BRIDGE_EXTENSION_ID);
  if (!extension) {
    throw new Error(
      "OAI2LMApi is not installed. Install oai2lmapi.oai2lmapi first.",
    );
  }

  if (!extension.isActive) {
    await extension.activate();
  }
}

function normalizeEndpoint(value) {
  let endpoint = value.trim().replace(/\/+$/, "");

  if (!endpoint.toLowerCase().endsWith("/v1")) {
    endpoint = `${endpoint}/v1`;
  }

  return endpoint;
}

async function revealOutputPanel() {
  const commands = [
    "workbench.action.output.show",
    "workbench.panel.output.focus",
    "workbench.action.output.toggleOutput",
  ];

  for (const command of commands) {
    try {
      await vscode.commands.executeCommand(command);
      return;
    } catch {
      // Try the next VS Code command name. Command IDs vary across builds.
    }
  }
}

function showError(prefix, error) {
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : String(error);
  vscode.window.showErrorMessage(`${EXTENSION_DISPLAY_NAME}: ${prefix}: ${message}`);
}

module.exports = {
  activate,
  deactivate,
};
