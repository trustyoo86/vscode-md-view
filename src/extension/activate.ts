import * as vscode from "vscode";
import { readExtensionConfig, CONFIG_NAMESPACE } from "../config/configuration";
import { registerCommands } from "./commands";
import { ExtensionLogger } from "../logging/ExtensionLogger";
import type { ExtensionApi } from "../types";

export function activate(context: vscode.ExtensionContext): ExtensionApi {
  const outputChannel = vscode.window.createOutputChannel("Markdown View");
  const logger = new ExtensionLogger(outputChannel);
  context.subscriptions.push(logger);

  const config = readExtensionConfig(
    vscode.workspace.getConfiguration(CONFIG_NAMESPACE)
  );

  const previewPanels: vscode.WebviewPanel[] = [];

  const commandDisposables = registerCommands({
    config,
    logger,
    previewPanels
  });
  context.subscriptions.push(...commandDisposables);

  logger.info("Markdown View extension activated.", {
    autoOpenPreview: config.autoOpenPreview,
    translationEnabledByDefault: config.translationEnabledByDefault,
    defaultTargetLanguage: config.defaultTargetLanguage
  });

  return {
    getPreviewPanels: () => previewPanels.slice()
  };
}

export function deactivate(): void {
  // VS Code disposes registered subscriptions automatically.
}
