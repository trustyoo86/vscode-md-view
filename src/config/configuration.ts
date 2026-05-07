import type * as vscode from "vscode";
import type { ExtensionConfig } from "../types";

export const CONFIG_NAMESPACE = "vscodeMdView";

export const DEFAULT_EXTENSION_CONFIG: ExtensionConfig = {
  autoOpenPreview: true,
  translationEnabledByDefault: false,
  defaultTargetLanguage: "ko"
};

export function readExtensionConfig(
  configuration: vscode.WorkspaceConfiguration
): ExtensionConfig {
  try {
    return {
      autoOpenPreview: normalizeBoolean(
        configuration.get("autoOpenPreview"),
        DEFAULT_EXTENSION_CONFIG.autoOpenPreview
      ),
      translationEnabledByDefault: normalizeBoolean(
        configuration.get("translation.enabledByDefault"),
        DEFAULT_EXTENSION_CONFIG.translationEnabledByDefault
      ),
      defaultTargetLanguage: normalizeLanguage(
        configuration.get("translation.defaultTargetLanguage"),
        DEFAULT_EXTENSION_CONFIG.defaultTargetLanguage
      )
    };
  } catch {
    return { ...DEFAULT_EXTENSION_CONFIG };
  }
}

export function normalizeBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function normalizeLanguage(value: unknown, fallback: string): string {
  if (typeof value !== "string") {
    return fallback;
  }

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : fallback;
}
