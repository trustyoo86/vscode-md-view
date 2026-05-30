import * as vscode from "vscode";
import { COMMANDS, type ExtensionConfig } from "../types";
import type { ExtensionLogger } from "../logging/ExtensionLogger";

interface CommandDependencies {
  config: ExtensionConfig;
  logger: ExtensionLogger;
  previewPanels: vscode.WebviewPanel[];
}

export function registerCommands({
  config,
  logger,
  previewPanels
}: CommandDependencies): vscode.Disposable[] {
  const openPreview = vscode.commands.registerCommand(
    COMMANDS.openPreview,
    safeCommand(COMMANDS.openPreview, logger, () =>
      openPreviewCommand({ config, logger, previewPanels })
    )
  );

  const openPreviewToSide = vscode.commands.registerCommand(
    COMMANDS.openPreviewToSide,
    safeCommand(COMMANDS.openPreviewToSide, logger, () =>
      openPreviewToSideCommand({ config, logger, previewPanels })
    )
  );

  return [openPreview, openPreviewToSide];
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

const PREVIEW_VIEW_TYPE = "vscodeMdView.preview";

function openPreviewToSideCommand({
  logger,
  previewPanels
}: CommandDependencies): void {
  const editor = vscode.window.activeTextEditor;

  if (!editor) {
    logger.warn("openPreviewToSide skipped: no active editor.");
    return;
  }

  const document = editor.document;

  const panel = vscode.window.createWebviewPanel(
    PREVIEW_VIEW_TYPE,
    `Preview: ${document.fileName.split("/").pop() ?? "Untitled"}`,
    { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
    { enableScripts: false }
  );

  panel.webview.html = buildPreviewHtml(document.getText());
  previewPanels.push(panel);

  panel.onDidDispose(() => {
    const index = previewPanels.indexOf(panel);
    if (index >= 0) {
      previewPanels.splice(index, 1);
    }
  });

  logger.info("openPreviewToSide created a side preview panel.", {
    documentUri: document.uri.toString(),
    viewColumn: panel.viewColumn
  });
}

function buildPreviewHtml(source: string): string {
  const escaped = source
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Markdown Preview</title>
<style>
  body { font-family: var(--vscode-font-family); padding: 1rem; }
  pre { white-space: pre-wrap; word-wrap: break-word; }
</style>
</head>
<body>
<pre>${escaped}</pre>
</body>
</html>`;
}
