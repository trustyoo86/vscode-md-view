# UOW-001 도메인 엔티티

## 1. 도메인 개념

UOW-001은 전통적인 비즈니스 도메인 엔티티보다 VS Code 확장 실행 도메인의 구조적 객체를 다룬다.

## 2. 엔티티와 값 객체

### ExtensionConfig

```typescript
interface ExtensionConfig {
  autoOpenPreview: boolean;
  translationEnabledByDefault: boolean;
  defaultTargetLanguage: string;
}
```

- **역할**: VS Code 설정을 확장이 사용하기 쉬운 형태로 정규화한 값 객체
- **생성 위치**: configuration helper
- **소비자**: ExtensionEntrypoint, 후속 PreviewManager, TranslationPanelController

### PreviewSession

```typescript
interface PreviewSession {
  documentUri: string;
  panelId: string;
  isTranslationVisible: boolean;
}
```

- **역할**: 문서와 preview Webview panel의 연결 상태를 표현한다.
- **UOW-001 용도**: 후속 UOW와의 타입 계약 초안
- **주요 소비자**: PreviewManager, TranslationPanelController

### PreviewAnchor

```typescript
interface PreviewAnchor {
  id: string;
  sourceLine: number;
  kind: "line" | "heading" | "block";
}
```

- **역할**: editor line과 Webview 내 scroll target을 연결하는 anchor
- **UOW-001 용도**: 후속 MarkdownRenderer와 SyncMapper의 공통 타입 초안

### SyncTarget

```typescript
interface SyncTarget {
  anchorId: string;
  behavior: "nearest" | "exact";
}
```

- **역할**: Webview가 이동해야 할 preview 위치를 표현한다.
- **UOW-001 용도**: 후속 sync message contract의 타입 초안

### TranslationRequest

```typescript
interface TranslationRequest {
  sourceText: string;
  sourceLanguage?: string;
  targetLanguage: string;
}
```

- **역할**: 번역 provider에 전달할 요청 값 객체
- **UOW-001 용도**: 후속 mock provider와 실제 provider의 입력 타입 초안

### TranslationResult

```typescript
interface TranslationResult {
  translatedText: string;
  provider: "mock" | "google";
  isMock: boolean;
}
```

- **역할**: 번역 provider 결과 값 객체
- **UOW-001 용도**: 후속 번역 UI message contract의 출력 타입 초안

### ExtensionCommand

```typescript
type ExtensionCommand = "vscode-md-view.openPreview";
```

- **역할**: UOW-001에서 등록하는 최소 command 식별자
- **후속 확장**: UOW-006에서 refresh, translation toggle command를 추가한다.

### ExtensionLogger

```typescript
interface ExtensionLogger {
  info(message: string, context?: unknown): void;
  warn(message: string, context?: unknown): void;
  error(message: string, error?: unknown): void;
}
```

- **역할**: VS Code output channel 기반 진단 경계
- **소비자**: ExtensionEntrypoint, command handler, 후속 컴포넌트

## 3. 엔티티 관계

```text
ExtensionEntrypoint
  -> reads ExtensionConfig
  -> registers ExtensionCommand
  -> uses ExtensionLogger
  -> prepares future PreviewSession boundary

Future PreviewManager
  -> owns PreviewSession
  -> consumes PreviewAnchor and SyncTarget

Future TranslationProvider
  -> consumes TranslationRequest
  -> returns TranslationResult
```

## 4. 불변 조건

- `ExtensionConfig.defaultTargetLanguage`는 빈 문자열이면 안 된다.
- `PreviewAnchor.sourceLine`은 0 이상이어야 한다.
- `SyncTarget.anchorId`는 빈 문자열이면 안 된다.
- `TranslationRequest.sourceText`는 provider 호출 전 trim 이후 빈 문자열이면 graceful fallback 대상이다.
- `TranslationResult.provider`는 허용된 provider literal 중 하나여야 한다.

## 5. 후속 설계 메모

- 위치 매핑과 설정 변환의 PBT 상세는 UOW-007, NFR Design에서 확정한다.
- Webview message 타입은 UOW-002부터 구체화한다.
- 번역 provider 오류 모델은 UOW-005에서 구체화한다.
