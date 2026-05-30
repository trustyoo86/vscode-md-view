import * as path from "path";
import { glob } from "glob";
import Mocha from "mocha";

const LOG_PREFIX = "[test/suite/index]";

function log(message: string, context?: unknown): void {
  const timestamp = new Date().toISOString();
  if (context !== undefined) {
    console.log(`${LOG_PREFIX} ${timestamp} ${message}`, context);
  } else {
    console.log(`${LOG_PREFIX} ${timestamp} ${message}`);
  }
}

export async function run(): Promise<void> {
  log("test suite entry invoked inside VS Code extension host");

  const mocha = new Mocha({
    ui: "tdd",
    color: true,
    reporter: "spec",
    timeout: 20_000
  });

  const testsRoot = path.resolve(__dirname);
  log("scanning for plugin tests", { testsRoot, pattern: "**/*.test.js" });

  const files = await glob("**/*.test.js", { cwd: testsRoot });
  log(`discovered ${files.length} test file(s)`, files);

  if (files.length === 0) {
    log("no test files matched — skipping mocha run but reporting success");
    return;
  }

  for (const file of files) {
    const absolute = path.resolve(testsRoot, file);
    log("adding test file to mocha", { absolute });
    mocha.addFile(absolute);
  }

  await new Promise<void>((resolve, reject) => {
    try {
      log("starting mocha runner");
      mocha.run((failures) => {
        log(`mocha runner finished with ${failures} failure(s)`);
        if (failures > 0) {
          reject(new Error(`${failures} test(s) failed.`));
        } else {
          resolve();
        }
      });
    } catch (error) {
      log("mocha runner threw synchronously", error);
      reject(error);
    }
  });

  log("test suite run() completed normally");
}
