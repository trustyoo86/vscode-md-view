import * as path from "path";
import {
  downloadAndUnzipVSCode,
  resolveCliPathFromVSCodeExecutablePath,
  runTests
} from "@vscode/test-electron";

async function main(): Promise<void> {
  const extensionDevelopmentPath = path.resolve(__dirname, "../../");
  const extensionTestsPath = path.resolve(__dirname, "./suite/index");
  const vscodeExecutablePath = resolveCliPathFromVSCodeExecutablePath(
    await downloadAndUnzipVSCode("1.90.0")
  );

  await runTests({
    extensionDevelopmentPath,
    extensionTestsPath,
    vscodeExecutablePath
  });
}

main().catch((error) => {
  console.error("Failed to run extension tests", error);
  process.exit(1);
});
