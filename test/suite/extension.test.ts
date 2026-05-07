import * as assert from "assert";
import * as vscode from "vscode";
import { COMMANDS } from "../../src/types";

export async function runCommandRegistrationTest(): Promise<void> {
  const extension = vscode.extensions.getExtension("local.vscode-md-view");
  assert.ok(extension, "Extension should be discoverable by id.");

  await extension.activate();

  const commands = await vscode.commands.getCommands(true);

  assert.ok(
    commands.includes(COMMANDS.openPreview),
    `${COMMANDS.openPreview} should be registered`
  );
}
