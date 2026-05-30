import type * as vscode from "vscode";

export interface ExtensionConfig {
  autoOpenPreview: boolean;
  translationEnabledByDefault: boolean;
  defaultTargetLanguage: string;
}

export interface PreviewSession {
  documentUri: string;
  panelId: string;
  isTranslationVisible: boolean;
}

export interface PreviewAnchor {
  id: string;
  sourceLine: number;
  kind: "line" | "heading" | "block";
}

export interface SyncTarget {
  anchorId: string;
  behavior: "nearest" | "exact";
}

export interface TranslationRequest {
  sourceText: string;
  sourceLanguage?: string;
  targetLanguage: string;
}

export interface TranslationResult {
  translatedText: string;
  provider: "mock" | "google";
  isMock: boolean;
}

export type ExtensionCommand =
  | "vscode-md-view.openPreview"
  | "vscode-md-view.openPreviewToSide";

export const COMMANDS = {
  openPreview: "vscode-md-view.openPreview",
  openPreviewToSide: "vscode-md-view.openPreviewToSide"
} as const satisfies Record<string, ExtensionCommand>;

export interface ExtensionApi {
  getPreviewPanels(): readonly vscode.WebviewPanel[];
}
