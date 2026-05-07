# 컴포넌트 의존성

## 1. 의존성 방향 원칙

- VS Code API 접근은 `ExtensionEntrypoint`와 `PreviewManager`에 집중한다.
- 렌더링, sync 계산, provider 호출은 독립 컴포넌트로 분리한다.
- Webview 메시지는 `WebviewMessageRouter`를 통해서만 주고받는다.
- `TranslationProvider`는 preview 또는 VS Code API를 알지 않는다.
- `SyncMapper`는 순수 계산 컴포넌트로 유지하되, 테스트 상세는 후속 단계에서 다룬다.

## 2. 의존성 매트릭스

| 호출자 | 의존 대상 | 관계 | 목적 |
|---|---|---|---|
| ExtensionEntrypoint | PreviewManager | 직접 생성 및 호출 | 자동 preview, 명령 처리 |
| ExtensionEntrypoint | TranslationPanelController | 직접 생성 및 호출 | 번역 토글 명령 처리 |
| ExtensionEntrypoint | ExtensionLogger | 직접 생성 및 호출 | 활성화 및 명령 오류 기록 |
| PreviewManager | MarkdownRenderer | 호출 | Markdown을 Webview HTML로 렌더링 |
| PreviewManager | SyncMapper | 호출 | editor 위치를 preview anchor로 변환 |
| PreviewManager | WebviewMessageRouter | 호출 | Webview render/scroll 메시지 전송 |
| PreviewManager | ExtensionLogger | 호출 | preview lifecycle 오류 기록 |
| TranslationPanelController | TranslationProvider | 호출 | mock 번역 결과 생성 |
| TranslationPanelController | WebviewMessageRouter | 호출 | 번역 결과 메시지 전송 |
| TranslationPanelController | ExtensionLogger | 호출 | provider 오류 기록 |
| WebviewMessageRouter | TranslationPanelController | 라우팅 | Webview 번역 요청 처리 |
| MarkdownRenderer | 없음 | 독립 | 입력 Markdown 기반 HTML 생성 |
| SyncMapper | 없음 | 독립 | 입력 line과 anchor 기반 매핑 계산 |
| TranslationProvider | 없음 | 독립 | mock 번역 결과 반환 |

## 3. 통신 패턴

### 3.1 Extension Host 내부 호출

- TypeScript class 또는 module 간 직접 메서드 호출을 사용한다.
- 주요 입력/출력은 `component-methods.md`의 interface 초안을 따른다.
- 비동기 작업은 `Promise` 기반으로 표현한다.

### 3.2 Extension Host와 Webview 간 메시지

- Extension host에서 Webview로 보내는 메시지:
  - `render`: HTML 본문과 상태 전달
  - `scrollToAnchor`: preview anchor 이동 요청
  - `translationStateChanged`: 번역 UI 표시 상태 전달
  - `translationResult`: mock 번역 결과 전달
- Webview에서 Extension host로 보내는 메시지:
  - `ready`: Webview 초기화 완료
  - `toggleTranslation`: 번역 UI 토글 요청
  - `translateSelection`: 선택 또는 지정 텍스트 번역 요청

### 3.3 설정 전달

- `ExtensionEntrypoint`가 VS Code 설정을 읽는다.
- 설정은 `ExtensionConfig`로 정규화한다.
- `PreviewManager`와 `TranslationPanelController`는 정규화된 설정만 받는다.

## 4. 데이터 흐름

### 4.1 자동 preview 흐름

1. VS Code editor event
2. `ExtensionEntrypoint`
3. `PreviewManager.ensurePreview`
4. `MarkdownRenderer.render`
5. `WebviewMessageRouter.postMessage`
6. Webview preview 표시

### 4.2 sync 흐름

1. VS Code selection 또는 visible range event
2. `ExtensionEntrypoint`
3. `PreviewManager`
4. `SyncMapper.mapToPreviewAnchor`
5. `WebviewMessageRouter.postMessage`
6. Webview scroll 적용

### 4.3 번역 흐름

1. 사용자 명령 또는 Webview action
2. `ExtensionEntrypoint` 또는 `WebviewMessageRouter`
3. `TranslationPanelController`
4. `TranslationProvider.translate`
5. `TranslationPanelController`
6. `WebviewMessageRouter.postMessage`
7. Webview 번역 영역 표시

## 5. 결합도와 변경 영향

| 변경 항목 | 영향받는 컴포넌트 | 영향 수준 |
|---|---|---|
| 자체 Webview에서 VS Code 내장 preview로 전환 | PreviewManager, MarkdownRenderer, WebviewMessageRouter, TranslationPanelController | 높음 |
| mock provider에서 Google provider 추가 | TranslationProvider, TranslationPanelController, 설정 wiring | 중간 |
| sync 알고리즘 정교화 | SyncMapper, MarkdownRenderer anchor 생성 | 중간 |
| 설정 구조 변경 | ExtensionEntrypoint, PreviewManager, TranslationPanelController | 중간 |
| 명령 추가 | ExtensionEntrypoint, 관련 controller | 낮음 |

## 6. 설계 리스크

- 자체 Webview는 UI 제어권이 크지만 렌더링 보안과 asset loading 제약을 직접 다뤄야 한다.
- 명령과 설정을 `ExtensionEntrypoint`에서 직접 관리하면 초기 구현은 단순하지만 파일이 커질 수 있다.
- 테스트 상세를 후속 단계로 미루기 때문에 NFR Design에서 PBT 후보를 반드시 재검토해야 한다.
