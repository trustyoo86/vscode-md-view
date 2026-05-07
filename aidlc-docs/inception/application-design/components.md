# 컴포넌트 정의

## 1. 설계 결정 요약

- **렌더링 전략**: 자체 Webview 기반 preview를 우선 설계한다.
- **번역 UI 경계**: `TranslationPanelController`와 `TranslationProvider`를 별도 컴포넌트로 분리한다.
- **동기화 책임**: `SyncMapper`가 위치 계산을 담당하고 `PreviewManager`는 적용을 조정한다.
- **타입 정의 수준**: TypeScript `interface` 기준으로 주요 입력/출력 타입을 명확히 정의한다.
- **명령과 설정 구조**: 초기 설계에서는 `ExtensionEntrypoint`가 명령과 설정 wiring을 직접 관리한다.
- **테스트 가능성**: 상세 테스트 설계는 후속 Functional Design과 NFR Design에서 다룬다.

## 2. 컴포넌트 목록

| 컴포넌트 | 목적 | 주요 책임 |
|---|---|---|
| ExtensionEntrypoint | VS Code 확장 생명주기와 wiring 관리 | 확장 활성화, 명령 등록, 설정 읽기, 이벤트 구독, 컴포넌트 생성 |
| PreviewManager | Markdown preview 세션 관리 | Markdown 문서 감지, Webview 패널 생성, 중복 방지, preview 갱신 조정 |
| MarkdownRenderer | Markdown을 Webview HTML로 변환 | Markdown 렌더링, 코드 블록, 체크박스, Mermaid 렌더링 hook 제공 |
| SyncMapper | 에디터 위치와 preview 위치 매핑 | line/heading/block 기반 anchor 계산, 위치 매핑 결과 생성 |
| TranslationPanelController | preview 내 번역 UI 상태 관리 | 번역 패널 표시/숨김, 원문/번역 표시 요청, provider 호출 조정 |
| TranslationProvider | 번역 provider 추상화 | mock 번역 제공, 향후 Google Translate provider 확장 지점 제공 |
| WebviewMessageRouter | Webview와 extension host 간 메시지 라우팅 | Webview 이벤트 수신, 명령 라우팅, preview 상태 업데이트 |
| ExtensionLogger | 내부 오류 및 진단 메시지 기록 | 사용자 작업을 방해하지 않는 오류 기록, 디버깅용 메시지 출력 |

## 3. 컴포넌트 상세

### 3.1 ExtensionEntrypoint

**목적**: VS Code 확장의 시작점으로서 컴포넌트 인스턴스를 구성하고 VS Code API 이벤트와 명령을 연결한다.

**책임**:
- `activate` 시 주요 컴포넌트를 생성한다.
- Markdown 문서 열림, active editor 변경, selection 변경 이벤트를 구독한다.
- preview 열기, preview 새로고침, 번역 토글 명령을 등록한다.
- VS Code 설정을 읽어 초기 동작을 결정한다.

**비책임**:
- Markdown 렌더링 자체를 수행하지 않는다.
- sync 계산을 직접 수행하지 않는다.
- 번역 provider 구현 세부를 알지 않는다.

### 3.2 PreviewManager

**목적**: Markdown 문서별 Webview preview 생명주기를 관리한다.

**책임**:
- Markdown 문서인지 판별한다.
- 오른쪽 editor group에 Webview preview를 생성한다.
- 동일 문서 preview가 이미 있으면 재사용한다.
- 문서 변경 또는 selection 변경 시 렌더링과 sync 적용을 조정한다.
- Webview dispose 시 세션 상태를 정리한다.

**비책임**:
- Markdown을 HTML로 변환하지 않는다.
- 위치 매핑 규칙을 직접 계산하지 않는다.
- 번역문 생성 로직을 갖지 않는다.

### 3.3 MarkdownRenderer

**목적**: Markdown 문서를 Webview에서 표시 가능한 HTML로 렌더링한다.

**책임**:
- Markdown 본문을 HTML로 변환한다.
- 코드 블록과 체크박스를 표시 가능한 형태로 렌더링한다.
- Mermaid 블록을 렌더링 가능한 placeholder 또는 client-side hook으로 변환한다.
- sync anchor를 삽입할 수 있는 구조를 제공한다.

**비책임**:
- Webview 패널을 직접 생성하지 않는다.
- VS Code editor 이벤트를 직접 구독하지 않는다.

### 3.4 SyncMapper

**목적**: 에디터 line/selection 정보를 preview anchor로 변환한다.

**책임**:
- 현재 cursor line 또는 visible range를 입력으로 받는다.
- Markdown 구조 분석 결과를 바탕으로 가장 가까운 preview anchor를 계산한다.
- heading, line anchor, block 단위 근사 매핑을 지원한다.

**비책임**:
- Webview 스크롤 명령을 직접 전송하지 않는다.
- VS Code 이벤트를 직접 구독하지 않는다.

### 3.5 TranslationPanelController

**목적**: preview 안의 원문/번역 표시 UI 상태와 provider 호출 흐름을 조정한다.

**책임**:
- 번역 UI 표시 여부를 관리한다.
- Webview에서 선택되거나 지정된 원문 텍스트를 provider에 전달한다.
- mock provider 결과를 preview에 표시하도록 message를 만든다.
- provider 실패 시 사용자 작업을 중단하지 않는 fallback 메시지를 제공한다.

**비책임**:
- 실제 Google Cloud Translation API를 직접 호출하지 않는다.
- Markdown 렌더링을 직접 수행하지 않는다.

### 3.6 TranslationProvider

**목적**: 번역 provider 구현을 교체 가능한 인터페이스로 제공한다.

**책임**:
- 초기 구현에서는 mock 번역 결과를 반환한다.
- 향후 Google Translate provider가 동일 인터페이스를 구현할 수 있도록 한다.
- provider 가용성 상태를 표현한다.

**비책임**:
- preview UI 표시를 직접 관리하지 않는다.
- VS Code 설정을 직접 읽지 않는다.

### 3.7 WebviewMessageRouter

**목적**: Webview와 extension host 사이의 메시지를 타입별로 라우팅한다.

**책임**:
- Webview에서 발생한 toggle, translate request, ready 이벤트를 수신한다.
- Extension host에서 Webview로 scroll, render, translation update 메시지를 전송한다.
- 알 수 없는 메시지는 안전하게 무시하거나 로깅한다.

### 3.8 ExtensionLogger

**목적**: 프로토타입에서 오류를 숨기지 않되 사용자 작업을 방해하지 않는 진단 경로를 제공한다.

**책임**:
- preview 생성 실패, 렌더링 실패, provider 실패를 기록한다.
- 필요 시 VS Code output channel로 메시지를 보낸다.
- 사용자에게 보여야 하는 오류와 내부 로그를 구분한다.

## 4. 요구사항 추적

| 요구사항 | 관련 컴포넌트 |
|---|---|
| FR-001 | ExtensionEntrypoint, PreviewManager |
| FR-002 | PreviewManager |
| FR-003 | PreviewManager, SyncMapper, WebviewMessageRouter |
| FR-004 | MarkdownRenderer |
| FR-005 | TranslationPanelController, TranslationProvider, WebviewMessageRouter |
| FR-006 | TranslationProvider, TranslationPanelController |
| FR-007 | ExtensionEntrypoint, PreviewManager, TranslationPanelController |
| FR-008 | 모든 컴포넌트 |
| NFR-001 | ExtensionEntrypoint, PreviewManager |
| NFR-002 | PreviewManager, MarkdownRenderer, SyncMapper |
| NFR-003 | ExtensionLogger, PreviewManager, TranslationPanelController |
| NFR-004 | 모든 컴포넌트 |
| NFR-005 | SyncMapper, TranslationProvider, MarkdownRenderer |
