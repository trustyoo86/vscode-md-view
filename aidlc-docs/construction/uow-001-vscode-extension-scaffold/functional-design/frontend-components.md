# UOW-001 Frontend/Extension Interaction Components

## 1. 범위

UOW-001은 일반적인 웹 frontend 컴포넌트를 만들지 않지만, VS Code 사용자와 상호작용하는 command surface와 Extension Development Host 실행 흐름을 정의한다.

## 2. 사용자 상호작용 표면

### Command Palette 항목

| 항목 | 값 |
|---|---|
| Command ID | `vscode-md-view.openPreview` |
| 사용자 표시명 | `Markdown Preview: Open Preview` |
| 목적 | 현재 active Markdown 문서의 preview 열기 |
| UOW-001 동작 | command 등록과 handler 연결 확인 |
| 후속 연결 | UOW-002에서 실제 `PreviewManager.ensurePreview` 호출 |

## 3. Interaction Flow

### IF-001 Preview 열기 command 실행

1. 사용자가 Command Palette에서 `Markdown Preview: Open Preview`를 선택한다.
2. VS Code가 command activation event로 확장을 활성화한다.
3. `activate(context)`가 command handler를 등록한다.
4. command handler가 현재 active editor를 조회한다.
5. active editor가 없으면 output channel에 warning을 기록한다.
6. active editor가 있으면 후속 PreviewManager 연결 지점으로 문서 정보를 전달할 준비를 한다.

## 4. 상태 정의

| 상태 | 설명 | 처리 |
|---|---|---|
| ExtensionInactive | command 실행 전 확장이 아직 활성화되지 않음 | VS Code activation event로 활성화 |
| ExtensionActive | `activate` 완료, command 등록 완료 | 사용자 command 대기 |
| NoActiveEditor | command 실행 시 active editor 없음 | warning 로그, 작업 중단 |
| ActiveEditorReady | active editor 존재 | 후속 preview manager 연결점 호출 준비 |
| CommandFailure | command handler 내부 오류 | error 로그, 확장 유지 |

## 5. Validation Rules

- command handler는 active editor가 없어도 throw하지 않는다.
- command handler는 후속 preview 기능이 아직 연결되지 않은 상태에서도 확장이 중단되지 않도록 설계한다.
- UOW-001에서 실제 preview Webview는 열지 않는다.

## 6. 접근성 및 사용성 메모

- command 이름은 사용자가 기능을 이해할 수 있도록 `Markdown Preview: Open Preview`처럼 명확하게 둔다.
- UOW-001에서는 UI 표시보다 command 등록과 extension activation 검증을 우선한다.
- 사용자-facing 오류 메시지는 과도하게 표시하지 않고, 초기에는 output channel 중심으로 진단한다.

## 7. 후속 연결

- UOW-002에서 command handler는 `PreviewManager.ensurePreview(activeEditor.document)`를 호출하도록 구체화된다.
- UOW-006에서 refresh와 translation toggle command가 추가된다.
