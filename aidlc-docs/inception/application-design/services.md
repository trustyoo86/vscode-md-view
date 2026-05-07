# 서비스 설계

## 1. 서비스 계층 개요

초기 설계는 별도 서버나 백엔드 서비스가 없는 VS Code extension host 내부 서비스 구조다. 서비스는 컴포넌트 간 오케스트레이션 역할을 하며, 실제 구현에서는 class 또는 module 함수 조합으로 표현될 수 있다.

## 2. Preview Orchestration Service

### 목적

Markdown 문서를 열었을 때 자동 preview 생성, 렌더링, 동기화 적용을 조정한다.

### 참여 컴포넌트

- ExtensionEntrypoint
- PreviewManager
- MarkdownRenderer
- SyncMapper
- WebviewMessageRouter
- ExtensionLogger

### 주요 흐름

1. `ExtensionEntrypoint`가 active editor 또는 document open 이벤트를 받는다.
2. `PreviewManager.isMarkdownDocument`가 Markdown 여부를 판별한다.
3. 자동 preview 설정이 활성화되어 있으면 `PreviewManager.ensurePreview`를 호출한다.
4. `MarkdownRenderer.render`가 Webview HTML과 anchor 목록을 만든다.
5. `PreviewManager`가 Webview에 render 메시지를 보낸다.
6. selection 또는 scroll 관련 이벤트가 발생하면 `SyncMapper.mapToPreviewAnchor`로 이동 대상 anchor를 계산한다.
7. `PreviewManager.syncPreview`가 Webview에 scroll 메시지를 보낸다.

### 실패 처리 원칙

- preview 생성 실패는 output/log에 남기고 editor 작업은 계속 가능해야 한다.
- 렌더링 실패 시 Webview에 오류 fallback을 표시한다.
- sync 실패는 조용히 무시하거나 진단 로그로만 남긴다.

## 3. Translation Display Service

### 목적

preview 안에서 원문과 mock 번역 결과를 표시하는 사용자 흐름을 조정한다.

### 참여 컴포넌트

- TranslationPanelController
- TranslationProvider
- WebviewMessageRouter
- PreviewManager
- ExtensionLogger

### 주요 흐름

1. 사용자가 VS Code 명령 또는 Webview UI에서 번역 표시를 토글한다.
2. `TranslationPanelController.toggleTranslation`이 세션 상태를 갱신한다.
3. Webview가 번역 요청 메시지를 보내면 `WebviewMessageRouter`가 controller로 라우팅한다.
4. `TranslationPanelController.requestTranslation`이 `TranslationProvider.translate`를 호출한다.
5. mock provider가 `TranslationResult`를 반환한다.
6. `TranslationPanelController.sendTranslationResult`가 Webview로 결과를 보낸다.

### 실패 처리 원칙

- mock provider가 실패해도 preview 자체는 유지되어야 한다.
- 실제 Google Translate 호출은 초기 범위가 아니므로 API key 오류 처리는 후속 설계로 둔다.
- provider 실패 시 Webview에는 간단한 fallback 메시지를 표시한다.

## 4. Command and Configuration Wiring

### 목적

사용자 명령과 VS Code 설정을 확장 동작에 연결한다.

### 설계 결정

사용자 답변에 따라 초기 설계에서는 `ExtensionEntrypoint`가 명령과 설정을 직접 관리한다. 단, 설정 결과는 `ExtensionConfig` 타입으로 변환해 다른 컴포넌트에 전달한다.

### 주요 명령 후보

| 명령 | 목적 | 연결 컴포넌트 |
|---|---|---|
| `vscode-md-view.openPreview` | 현재 Markdown 문서 preview 열기 | PreviewManager |
| `vscode-md-view.refreshPreview` | 현재 preview 새로고침 | PreviewManager, MarkdownRenderer |
| `vscode-md-view.toggleTranslation` | preview 번역 UI 켜기/끄기 | TranslationPanelController |

### 주요 설정 후보

| 설정 | 타입 | 기본값 | 목적 |
|---|---|---|---|
| `vscodeMdView.autoOpenPreview` | boolean | true | Markdown 파일 열 때 preview 자동 표시 |
| `vscodeMdView.translation.enabledByDefault` | boolean | false | 번역 UI 기본 표시 여부 |
| `vscodeMdView.translation.defaultTargetLanguage` | string | `ko` | mock 번역 대상 언어 기본값 |

## 5. Rendering Service Boundary

### 목적

Markdown 렌더링과 Webview HTML 생성을 preview session 관리에서 분리한다.

### 설계 결정

자체 Webview 기반 preview를 전제로 한다. 이를 통해 preview 안 번역 UI와 scroll anchor 제어를 일관되게 구현한다.

### 확장 문법 처리

- 코드 블록: Markdown renderer plugin 또는 기본 HTML 변환에서 처리한다.
- 체크박스: task list 형태를 HTML input 또는 읽기 전용 표시로 변환한다.
- Mermaid: 초기에는 client-side hook 또는 placeholder 전략을 설계하고, Functional Design에서 구체화한다.

## 6. 서비스 간 경계

| 서비스 | 호출 가능 대상 | 호출하지 않는 대상 |
|---|---|---|
| Preview Orchestration Service | Renderer, SyncMapper, Webview Router | TranslationProvider 직접 호출 |
| Translation Display Service | TranslationProvider, Webview Router | MarkdownRenderer 직접 호출 |
| Command and Configuration Wiring | PreviewManager, TranslationPanelController | 렌더링 세부 함수 직접 호출 |
| Rendering Service Boundary | MarkdownRenderer 내부 helper | VS Code command 등록 |

## 7. 후속 설계 항목

- Functional Design에서 각 이벤트 흐름의 세부 순서를 확정한다.
- NFR Design에서 렌더링 debounce, Webview 보안 정책, 오류 격리, 대용량 문서 처리 전략을 확정한다.
- PBT 세부 적용은 후속 NFR Design에서 판단한다.
