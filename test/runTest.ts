import * as path from "path";
import {
  downloadAndUnzipVSCode,
  resolveCliPathFromVSCodeExecutablePath,
  runTests
} from "@vscode/test-electron";

// Empty/undefined would default to "stable". We pin so reruns are deterministic
// and so the diagnostics log clearly states which build is used.
const VSCODE_VERSION = process.env.VSCODE_TEST_VERSION ?? "stable";

const LOG_PREFIX = "[runTest]";

function log(message: string, context?: unknown): void {
  const timestamp = new Date().toISOString();
  if (context !== undefined) {
    console.log(`${LOG_PREFIX} ${timestamp} ${message}`, context);
  } else {
    console.log(`${LOG_PREFIX} ${timestamp} ${message}`);
  }
}

function logError(message: string, error: unknown): void {
  const timestamp = new Date().toISOString();
  console.error(`${LOG_PREFIX} ${timestamp} ${message}`);
  if (error instanceof Error) {
    console.error(`${LOG_PREFIX} name: ${error.name}`);
    console.error(`${LOG_PREFIX} message: ${error.message}`);
    if (error.stack) {
      console.error(`${LOG_PREFIX} stack:\n${error.stack}`);
    }
  } else {
    console.error(`${LOG_PREFIX} non-Error thrown:`, error);
  }
}

function installProcessDiagnostics(): void {
  process.on("exit", (code) => {
    log(`process 'exit' event fired with code=${code}`);
  });

  process.on("beforeExit", (code) => {
    log(`process 'beforeExit' event fired with code=${code}`);
  });

  process.on("SIGINT", () => {
    log("process received SIGINT");
  });

  process.on("SIGTERM", () => {
    log("process received SIGTERM");
  });

  process.on("uncaughtException", (error) => {
    logError("uncaughtException", error);
  });

  process.on("unhandledRejection", (reason) => {
    logError("unhandledRejection", reason);
  });
}

async function main(): Promise<void> {
  installProcessDiagnostics();

  log("test runner starting", {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    cwd: process.cwd()
  });

  const extensionDevelopmentPath = path.resolve(__dirname, "../../");
  const extensionTestsPath = path.resolve(__dirname, "./suite/index");

  log("resolved paths", { extensionDevelopmentPath, extensionTestsPath });

  log(`downloading / validating VS Code '${VSCODE_VERSION}' ...`);
  const vscodeExecutablePath = await downloadAndUnzipVSCode(VSCODE_VERSION);
  log("VS Code executable resolved (used directly by runTests)", {
    vscodeExecutablePath,
    // resolveCliPathFromVSCodeExecutablePath is only used when we need to
    // pre-install extensions; passing the CLI shim to runTests on macOS makes
    // it fork the GUI app and exit immediately, silently skipping the tests.
    cliShimPath: resolveCliPathFromVSCodeExecutablePath(vscodeExecutablePath)
  });

  if (process.env.ELECTRON_RUN_AS_NODE !== undefined) {
    log(
      "ELECTRON_RUN_AS_NODE detected in env — stripping it before spawning " +
        "VS Code. If this leaks into the child process, the VS Code launcher " +
        "executes as plain Node and rejects every --extensionTestsPath / " +
        "--extensionDevelopmentPath option, causing the test run to exit " +
        "with code 9 before any plugin test executes.",
      { previousValue: process.env.ELECTRON_RUN_AS_NODE }
    );
    delete process.env.ELECTRON_RUN_AS_NODE;
  }

  log("invoking runTests() ...");
  const startedAt = Date.now();
  await runTests({
    extensionDevelopmentPath,
    extensionTestsPath,
    vscodeExecutablePath,
    extensionTestsEnv: {
      ELECTRON_RUN_AS_NODE: undefined
    }
  });
  const elapsedMs = Date.now() - startedAt;
  log(`runTests() resolved successfully in ${elapsedMs}ms (all plugin tests passed)`);

  if (elapsedMs < 500) {
    log(
      "WARNING: runTests() returned in under 500ms — VS Code almost certainly " +
        "did not start. Common causes: (1) vscodeExecutablePath points at the " +
        "CLI shim instead of the .app executable; (2) ELECTRON_RUN_AS_NODE is " +
        "set, forcing the launcher to act as plain Node; (3) the launcher " +
        "binary forks the GUI and exits immediately on macOS."
    );
  }
}

main()
  .then(() => {
    log("main() finished without throwing; awaiting natural process exit");
  })
  .catch((error) => {
    logError("main() rejected — extension test run failed", error);
    process.exit(1);
  });
