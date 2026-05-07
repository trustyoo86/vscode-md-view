# 컴포넌트 메서드

## 1. 공통 타입 초안

```typescript
interface ExtensionConfig {
  autoOpenPreview: boolean;
  translationEnabledByDefault: boolean;
  defaultTargetLanguage: string;
}

interface PreviewSession {
  documentUri: string;
  panelId: string;
  isTranslationVisible: boolean;
}

interface RenderInput {
  documentUri: string;
  markdown: string;
  activeLine?: number;
}

interface RenderResult {
  html: string;
  anchors: PreviewAnchor[];
}

interface PreviewAnchor {
  id: string;
  sourceLine: number;
  kind: "line" | "heading" | "block";
}

interface SyncInput {
  activeLine: number;
  visibleStartLine?: number;
  visibleEndLine?: number;
  anchors: PreviewAnchor[];
}

interface SyncTarget {
  anchorId: string;
  behavior: "nearest" | "exact";
}

interface TranslationRequest {
  sourceText: string;
  sourceLanguage?: string;
  targetLanguage: string;
}

interface TranslationResult {
  translatedText: string;
  provider: "mock" | "google";
  isMock: boolean;
}
```

## 2. ExtensionEntrypoint

| 메서드 | 입력 | 출력 | 목적 |
|---|---|---|---|
| `activate(context)` | `vscode.ExtensionContext` | `void` | 확장 활성화와 컴포넌트 wiring을 수행한다. |
| `deactivate()` | 없음 | `void` | 리소스 정리를 수행한다. |
| `registerCommands(context)` | `vscode.ExtensionContext` | `void` | preview 열기, 새로고침, 번역 토글 명령을 등록한다. |
| `registerEditorListeners(context)` | `vscode.ExtensionContext` | `void` | active editor, document open/change, selection 변경 이벤트를 연결한다. |
| `readConfig()` | 없음 | `ExtensionConfig` | VS Code 설정을 읽어 typed config로 변환한다. |

## 3. PreviewManager

| 메서드 | 입력 | 출력 | 목적 |
|---|---|---|---|
| `openPreview(document, options?)` | `vscode.TextDocument`, `OpenPreviewOptions?` | `Promise<PreviewSession>` | Markdown 문서의 Webview preview를 오른쪽에 연다. |
| `ensurePreview(document)` | `vscode.TextDocument` | `Promise<PreviewSession>` | 기존 preview를 재사용하거나 새로 생성한다. |
| `refreshPreview(documentUri)` | `string` | `Promise<void>` | 최신 Markdown 내용을 렌더링해 Webview에 반영한다. |
| `syncPreview(documentUri, syncTarget)` | `string`, `SyncTarget` | `Promise<void>` | Webview에 특정 anchor로 이동하라는 메시지를 보낸다. |
| `disposePreview(documentUri)` | `string` | `void` | 문서별 preview 세션을 정리한다. |
| `isMarkdownDocument(document)` | `vscode.TextDocument` | `boolean` | 자동 preview 대상 문서인지 판별한다. |

## 4. MarkdownRenderer

| 메서드 | 입력 | 출력 | 목적 |
|---|---|---|---|
| `render(input)` | `RenderInput` | `Promise<RenderResult>` | Markdown을 Webview HTML과 anchor 목록으로 변환한다. |
| `extractAnchors(markdown)` | `string` | `PreviewAnchor[]` | line, heading, block 기반 anchor 후보를 만든다. |
| `renderMermaidBlocks(markdown)` | `string` | `string` | Mermaid 블록을 렌더링 hook 또는 placeholder로 변환한다. |
| `buildWebviewHtml(body, options)` | `string`, `WebviewRenderOptions` | `string` | Webview에 주입할 전체 HTML 문서를 만든다. |

## 5. SyncMapper

| 메서드 | 입력 | 출력 | 목적 |
|---|---|---|---|
| `mapToPreviewAnchor(input)` | `SyncInput` | `SyncTarget | undefined` | editor 위치에 가장 가까운 preview anchor를 찾는다. |
| `findNearestAnchor(line, anchors)` | `number`, `PreviewAnchor[]` | `PreviewAnchor | undefined` | line 이하 또는 근처의 anchor를 선택한다. |
| `normalizeLine(line, maxLine)` | `number`, `number` | `number` | line 입력을 유효 범위로 보정한다. |

## 6. TranslationPanelController

| 메서드 | 입력 | 출력 | 목적 |
|---|---|---|---|
| `toggleTranslation(session)` | `PreviewSession` | `Promise<PreviewSession>` | preview 번역 UI 표시 상태를 전환한다. |
| `requestTranslation(session, request)` | `PreviewSession`, `TranslationRequest` | `Promise<TranslationResult>` | provider에 번역을 요청하고 결과를 반환한다. |
| `sendTranslationResult(session, result)` | `PreviewSession`, `TranslationResult` | `Promise<void>` | Webview에 번역 결과 메시지를 보낸다. |
| `getInitialPanelState(config)` | `ExtensionConfig` | `TranslationPanelState` | 초기 번역 패널 상태를 계산한다. |

## 7. TranslationProvider

| 메서드 | 입력 | 출력 | 목적 |
|---|---|---|---|
| `translate(request)` | `TranslationRequest` | `Promise<TranslationResult>` | mock 번역 결과를 반환한다. |
| `isAvailable()` | 없음 | `boolean` | provider가 현재 사용 가능한지 반환한다. |
| `getProviderName()` | 없음 | `"mock" | "google"` | provider 식별자를 반환한다. |

## 8. WebviewMessageRouter

| 메서드 | 입력 | 출력 | 목적 |
|---|---|---|---|
| `bind(session, panel)` | `PreviewSession`, `vscode.WebviewPanel` | `void` | Webview message listener를 연결한다. |
| `handleMessage(session, message)` | `PreviewSession`, `WebviewMessage` | `Promise<void>` | message type별 controller 호출을 수행한다. |
| `postMessage(session, message)` | `PreviewSession`, `ExtensionMessage` | `Promise<boolean>` | Webview로 typed message를 보낸다. |

## 9. ExtensionLogger

| 메서드 | 입력 | 출력 | 목적 |
|---|---|---|---|
| `info(message, context?)` | `string`, `unknown?` | `void` | 일반 진단 메시지를 기록한다. |
| `warn(message, context?)` | `string`, `unknown?` | `void` | 복구 가능한 문제를 기록한다. |
| `error(message, error?)` | `string`, `unknown?` | `void` | 실패 정보를 기록한다. |

## 10. 설계 메모

- 상세 business rule은 Functional Design에서 확정한다.
- 실제 VS Code API 타입 import 경로와 패널 lifecycle 세부 구현은 Code Generation 단계에서 확정한다.
- `ExtensionEntrypoint`가 명령과 설정 wiring을 직접 관리하되, 설정 파싱 결과는 `ExtensionConfig` 타입으로 제한한다.
