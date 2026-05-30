import * as assert from "assert";
import * as vscode from "vscode";
import { COMMANDS, type ExtensionApi } from "../../src/types";

const LOG_PREFIX = "[extension.test]";

function log(message: string, context?: unknown): void {
  const timestamp = new Date().toISOString();
  if (context !== undefined) {
    console.log(`${LOG_PREFIX} ${timestamp} ${message}`, context);
  } else {
    console.log(`${LOG_PREFIX} ${timestamp} ${message}`);
  }
}

async function waitForViewColumn(
  panel: vscode.WebviewPanel,
  timeoutMs = 1000
): Promise<vscode.ViewColumn | undefined> {
  if (panel.viewColumn !== undefined) {
    return panel.viewColumn;
  }
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      sub.dispose();
      resolve(panel.viewColumn);
    }, timeoutMs);
    const sub = panel.onDidChangeViewState(() => {
      if (panel.viewColumn !== undefined) {
        clearTimeout(timer);
        sub.dispose();
        resolve(panel.viewColumn);
      }
    });
  });
}

suite("vscode-md-view extension", () => {
  suiteSetup(() => {
    log("suiteSetup: starting vscode-md-view extension tests");
  });

  suiteTeardown(() => {
    log("suiteTeardown: finished vscode-md-view extension tests");
  });

  test("extension is discoverable and activates", async () => {
    log("looking up extension by id 'local.vscode-md-view'");
    const extension = vscode.extensions.getExtension("local.vscode-md-view");
    assert.ok(extension, "Extension should be discoverable by id.");

    log("activating extension");
    await extension.activate();
    log("extension activated", { isActive: extension.isActive });
  });

  test(`registers command ${COMMANDS.openPreview}`, async () => {
    log("listing all registered commands");
    const commands = await vscode.commands.getCommands(true);
    log(`total commands registered: ${commands.length}`);

    const hasCommand = commands.includes(COMMANDS.openPreview);
    log(`command '${COMMANDS.openPreview}' present: ${hasCommand}`);

    assert.ok(
      hasCommand,
      `${COMMANDS.openPreview} should be registered`
    );
  });

  test(`executes ${COMMANDS.openPreview} through VS Code dispatcher without active editor`, async () => {
    log("closing all editors so there is no active editor");
    await vscode.commands.executeCommand("workbench.action.closeAllEditors");

    assert.strictEqual(
      vscode.window.activeTextEditor,
      undefined,
      "Precondition: no active editor."
    );

    log("dispatching command — should be swallowed by safeCommand wrapper");
    const result = await vscode.commands.executeCommand(COMMANDS.openPreview);
    log("dispatch returned", { result });

    assert.strictEqual(
      result,
      undefined,
      "openPreview returns undefined on the no-editor branch."
    );
  });

  test(`executes ${COMMANDS.openPreview} against an actual markdown document`, async () => {
    log("opening an in-memory markdown document");
    const document = await vscode.workspace.openTextDocument({
      language: "markdown",
      content: "# Hello\n\nMarkdown View test fixture."
    });
    const editor = await vscode.window.showTextDocument(document);
    log("markdown document shown", {
      languageId: editor.document.languageId,
      uri: editor.document.uri.toString()
    });

    assert.strictEqual(
      vscode.window.activeTextEditor?.document.uri.toString(),
      document.uri.toString(),
      "Precondition: opened document is the active editor."
    );

    log("dispatching command on markdown editor");
    const result = await vscode.commands.executeCommand(COMMANDS.openPreview);
    log("dispatch returned", { result });

    assert.strictEqual(
      result,
      undefined,
      "openPreview returns undefined on the success branch too."
    );

    log("cleanup: closing editors");
    await vscode.commands.executeCommand("workbench.action.closeAllEditors");
  });

  test(`${COMMANDS.openPreviewToSide} opens a webview panel beside the markdown editor`, async () => {
    log("loading extension API via vscode.extensions");
    const extension = vscode.extensions.getExtension<ExtensionApi>(
      "local.vscode-md-view"
    );
    assert.ok(extension, "Extension should be discoverable.");
    const api = await extension.activate();
    assert.ok(api, "Extension activate() should return an ExtensionApi.");
    assert.strictEqual(
      typeof api.getPreviewPanels,
      "function",
      "ExtensionApi should expose getPreviewPanels()."
    );

    log("opening a markdown document in ViewColumn.One");
    const document = await vscode.workspace.openTextDocument({
      language: "markdown",
      content: "# Side preview tracer\n\nHello side preview."
    });
    await vscode.window.showTextDocument(document, vscode.ViewColumn.One);

    const before = api.getPreviewPanels().length;
    log(`preview panels before dispatch: ${before}`);

    log(`dispatching ${COMMANDS.openPreviewToSide}`);
    await vscode.commands.executeCommand(COMMANDS.openPreviewToSide);

    const panels = api.getPreviewPanels();
    log(`preview panels after dispatch: ${panels.length}`);

    assert.strictEqual(
      panels.length,
      before + 1,
      "A new webview panel should be created when openPreviewToSide runs."
    );

    const panel = panels[panels.length - 1];
    // viewColumn is assigned asynchronously when the panel is laid out.
    // Wait until the panel reports a real column (or up to ~1s).
    const resolvedColumn = await waitForViewColumn(panel);
    log("resolved panel info", {
      viewType: panel.viewType,
      title: panel.title,
      viewColumn: resolvedColumn
    });

    assert.strictEqual(
      resolvedColumn,
      vscode.ViewColumn.Two,
      "Panel should be placed beside the source editor (column Two when source is in One)."
    );

    log("cleanup: disposing panel and closing editors");
    panel.dispose();
    await vscode.commands.executeCommand("workbench.action.closeAllEditors");
  });
});
