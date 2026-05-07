import * as vscode from "vscode";
import { COMMANDS, type ExtensionConfig } from "../types";
import type { ExtensionLogger } from "../logging/ExtensionLogger";

interface CommandDependencies {
  config: ExtensionConfig;
  logger: ExtensionLogger;
}

export function registerCommands({
  config,
  logger
}: CommandDependencies): vscode.Disposable[] {
  const openPreview = vscode.commands.registerCommand(
    COMMANDS.openPreview,
    safeCommand(COMMANDS.openPreview, logger, () =>
      openPreviewCommand({ config, logger })
    )
  );

  return [openPreview];
}

export function safeCommand(
  commandName: string,
  logger: ExtensionLogger,
  handler: () => Promise<void> | void
): () => Promise<void> {
  return async () => {
    try {
      logger.info(`Command executed: ${commandName}`);
      await handler();
    } catch (error) {
      logger.error(`Command failed: ${commandName}`, error);
    }
  };
}

function openPreviewCommand({ config, logger }: CommandDependencies): void {
  const editor = vscode.window.activeTextEditor;

  if (!editor) {
    logger.warn("Open preview skipped because there is no active editor.");
    return;
  }

  logger.info("Open preview command accepted.", {
    documentUri: editor.document.uri.toString(),
    languageId: editor.document.languageId,
    autoOpenPreview: config.autoOpenPreview
  });
}
