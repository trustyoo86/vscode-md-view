# UOW-001 비즈니스 로직 모델

## 1. 단위 개요

`UOW-001 VS Code 확장 스캐폴드`는 VS Code 확장이 로컬 Extension Development Host에서 실행될 수 있는 최소 기반을 제공한다. 이 단위는 실제 Markdown preview 기능 전체를 구현하지 않고, 후속 작업 단위가 연결될 수 있는 activation, command, configuration, logging, common type 경계를 만든다.

## 2. 설계 결정

| 항목 | 결정 |
|---|---|
| Activation 방식 | command activation 중심 |
| 최소 command | 현재 Markdown preview 열기 command 하나 |
| 설정 읽기 | `autoOpenPreview`, `translation.enabledByDefault`, `translation.defaultTargetLanguage`를 typed config로 읽음 |
| 공통 타입 | `ExtensionConfig`, `PreviewSession`, `PreviewAnchor`, `SyncTarget`, `TranslationRequest`, `TranslationResult`를 초기 타입 파일에 포함 |
| Logging | VS Code output channel 기반 `ExtensionLogger` |

## 3. 주요 흐름

### 3.1 확장 활성화 흐름

1. 사용자가 `vscode-md-view.openPreview` command를 실행한다.
2. VS Code가 command activation event를 통해 확장을 활성화한다.
3. `activate(context)`가 호출된다.
4. `ExtensionLogger`를 생성한다.
5. 설정을 읽어 `ExtensionConfig`로 정규화한다.
6. 현재 Markdown preview 열기 command handler를 등록한다.
7. command handler는 현재 active editor를 확인하고 후속 UOW에서 구현될 preview manager 연결 지점을 호출할 준비를 한다.

### 3.2 command 실행 흐름

1. `vscode-md-view.openPreview`가 실행된다.
2. handler는 현재 active editor 존재 여부를 확인한다.
3. active editor가 없으면 사용자에게 안내 가능한 결과를 반환하고 로그를 남긴다.
4. active editor가 있으면 현재 문서 URI와 language id를 확인한다.
5. UOW-001에서는 실제 preview 생성 대신 preview manager 연결 지점 또는 placeholder 결과를 남긴다.

### 3.3 설정 정규화 흐름

1. VS Code workspace configuration에서 `vscodeMdView` namespace를 읽는다.
2. `autoOpenPreview` 값을 boolean으로 정규화한다.
3. `translation.enabledByDefault` 값을 boolean으로 정규화한다.
4. `translation.defaultTargetLanguage` 값을 string으로 정규화한다.
5. 누락 값은 기본값으로 보정한다.

### 3.4 logging 흐름

1. 확장 활성화, command 실행, 오류 발생 시 `ExtensionLogger`를 호출한다.
2. logger는 VS Code output channel에 메시지를 기록한다.
3. 복구 가능한 오류는 command 실패로 확장 전체가 중단되지 않도록 처리한다.

## 4. 데이터 흐름

```text
VS Code command
  -> activate(context)
  -> read configuration
  -> create logger
  -> register openPreview command
  -> command handler
  -> active editor inspection
  -> future PreviewManager boundary
```

## 5. 후속 작업 단위 연결점

| 후속 UOW | 연결점 |
|---|---|
| UOW-002 Markdown 자동 preview 관리 | `openPreview` command handler가 `PreviewManager.ensurePreview`로 연결된다. |
| UOW-003 Webview Markdown 렌더링 | 공통 타입의 `PreviewSession`, `PreviewAnchor`를 활용한다. |
| UOW-004 preview 위치 동기화 | `SyncTarget`, `PreviewAnchor` 타입을 활용한다. |
| UOW-005 번역 UI와 mock provider | `TranslationRequest`, `TranslationResult` 타입을 활용한다. |
| UOW-006 설정과 명령 | 설정 읽기와 command wiring을 확장한다. |
| UOW-007 테스트와 PBT 후보 | 설정 정규화 함수가 테스트 후보가 된다. |

## 6. 추적성

| 항목 | 연결 |
|---|---|
| 관련 작업 단위 | UOW-001 |
| 관련 스토리 | US-001, US-002 |
| 관련 요구사항 | FR-001, FR-008, NFR-003, NFR-004 |
