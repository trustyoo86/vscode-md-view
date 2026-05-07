import type * as vscode from "vscode";

type LogLevel = "info" | "warn" | "error";

export class ExtensionLogger implements vscode.Disposable {
  constructor(private readonly channel: vscode.OutputChannel) {}

  info(message: string, context?: unknown): void {
    this.write("info", message, context);
  }

  warn(message: string, context?: unknown): void {
    this.write("warn", message, context);
  }

  error(message: string, error?: unknown): void {
    this.write("error", message, this.formatError(error));
  }

  dispose(): void {
    this.channel.dispose();
  }

  private write(level: LogLevel, message: string, context?: unknown): void {
    const timestamp = new Date().toISOString();
    this.channel.appendLine(`[${timestamp}] [${level.toUpperCase()}] ${message}`);

    if (context !== undefined) {
      this.channel.appendLine(this.formatContext(context));
    }
  }

  private formatContext(context: unknown): string {
    if (typeof context === "string") {
      return context;
    }

    try {
      return JSON.stringify(context, null, 2);
    } catch {
      return String(context);
    }
  }

  private formatError(error: unknown): unknown {
    if (error instanceof Error) {
      return {
        name: error.name,
        message: error.message,
        stack: error.stack
      };
    }

    return error;
  }
}
