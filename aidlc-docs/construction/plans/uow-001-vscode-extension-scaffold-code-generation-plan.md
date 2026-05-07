# UOW-001 Code Generation 계획 - VS Code 확장 스캐폴드

## 1. 목적

이 문서는 `UOW-001 VS Code 확장 스캐폴드`의 코드 생성 단일 기준이다. Code Generation 단계에서는 이 계획의 순서를 따르며, 애플리케이션 코드는 워크스페이스 루트에 생성하고 `aidlc-docs/`에는 문서 산출물만 둔다.

## 2. 단위 컨텍스트

| 항목 | 내용 |
|---|---|
| 작업 단위 | UOW-001 VS Code 확장 스캐폴드 |
| 프로젝트 유형 | 그린필드 단일 VS Code extension 패키지 |
| 워크스페이스 루트 | `/Users/ian/workspace/vscode-md-view` |
| 애플리케이션 코드 위치 | 워크스페이스 루트 |
| 문서 위치 | `aidlc-docs/` |
| 선행 작업 단위 | 없음 |
| 후속 작업 단위 | UOW-002, UOW-006, UOW-007 |

## 3. 스토리 추적성

| 사용자 스토리 | UOW-001 커버리지 |
|---|---|
| US-001 Markdown 파일을 열면 오른쪽 preview가 자동으로 열린다 | extension activation과 preview command 기반을 제공한다. 자동 preview는 UOW-002에서 구현한다. |
| US-002 preview가 중복 생성되지 않고 현재 문서와 연결된다 | preview session 타입 초안을 제공한다. 실제 session 관리는 UOW-002에서 구현한다. |

## 4. 설계 입력

- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/functional-design/business-logic-model.md`
- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/functional-design/business-rules.md`
- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/functional-design/domain-entities.md`
- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/nfr-requirements/nfr-requirements.md`
- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/nfr-requirements/tech-stack-decisions.md`
- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/nfr-design/nfr-design-patterns.md`
- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/nfr-design/logical-components.md`

## 5. 생성 대상 경로

### 5.1 애플리케이션 코드

- `package.json`
- `tsconfig.json`
- `src/extension/activate.ts`
- `src/extension/commands.ts`
- `src/config/configuration.ts`
- `src/logging/ExtensionLogger.ts`
- `src/types.ts`
- `test/suite/extension.test.ts`
- `test/suite/index.ts`
- `test/runTest.ts`

### 5.2 문서 산출물

- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/code/code-generation-summary.md`

## 6. 인터페이스와 계약

### 6.1 Command

- command id: `vscode-md-view.openPreview`
- 등록 위치: `src/extension/commands.ts`
- activation event: `onCommand:vscode-md-view.openPreview`

### 6.2 Configuration

- namespace: `vscodeMdView`
- keys:
  - `autoOpenPreview`
  - `translation.enabledByDefault`
  - `translation.defaultTargetLanguage`

### 6.3 공통 타입

- `ExtensionConfig`
- `PreviewSession`
- `PreviewAnchor`
- `SyncTarget`
- `TranslationRequest`
- `TranslationResult`
- `ExtensionCommand`

### 6.4 Logging

- `ExtensionLogger` class는 VS Code output channel을 캡슐화한다.
- log level은 `info`, `warn`, `error`를 제공한다.
- 사용자 문서 본문은 기록하지 않는다.

## 7. 코드 생성 단계

### Step 1. Project Structure Setup

- [x] `package.json`을 생성한다.
- [x] `tsconfig.json`을 생성한다.
- [x] `src/extension`, `src/config`, `src/logging`, `test/suite` 디렉터리를 생성한다.
- [x] VS Code extension main entry를 `out/extension/activate.js`로 설정한다.
- [x] `compile`, `watch`, `test` script를 정의한다.

### Step 2. Common Types Generation

- [x] `src/types.ts`를 생성한다.
- [x] `ExtensionConfig`, `PreviewSession`, `PreviewAnchor`, `SyncTarget`, `TranslationRequest`, `TranslationResult`, `ExtensionCommand`를 정의한다.
- [x] 후속 UOW가 확장 가능한 타입 경계를 유지한다.

### Step 3. Configuration Generation

- [x] `src/config/configuration.ts`를 생성한다.
- [x] `DEFAULT_EXTENSION_CONFIG`를 정의한다.
- [x] `readExtensionConfig`를 구현한다.
- [x] `normalizeBoolean`, `normalizeLanguage` helper를 구현한다.
- [x] 잘못된 설정 값은 기본값으로 보정한다.

### Step 4. Logging Generation

- [x] `src/logging/ExtensionLogger.ts`를 생성한다.
- [x] VS Code output channel 기반 `ExtensionLogger` class를 구현한다.
- [x] `info`, `warn`, `error`, `dispose` method를 구현한다.
- [x] 오류 객체 formatting은 진단 가능하되 문서 본문 logging을 피한다.

### Step 5. Command Layer Generation

- [x] `src/extension/commands.ts`를 생성한다.
- [x] `safeCommand` wrapper를 구현한다.
- [x] `registerCommands`를 구현한다.
- [x] `vscode-md-view.openPreview` command를 등록한다.
- [x] active editor가 없으면 `warn` 로그 후 종료한다.
- [x] 실제 preview 생성은 UOW-002 연결 지점으로 남긴다.

### Step 6. Extension Entrypoint Generation

- [x] `src/extension/activate.ts`를 생성한다.
- [x] `activate(context)`에서 logger, config, command만 초기화한다.
- [x] 생성된 disposable을 `context.subscriptions`에 등록한다.
- [x] `deactivate()` export를 제공한다.
- [x] activation 완료 로그를 남긴다.

### Step 7. Package Contribution Generation

- [x] `package.json`에 command contribution을 정의한다.
- [x] `package.json`에 configuration contribution을 정의한다.
- [x] `activationEvents`에 `onCommand:vscode-md-view.openPreview`를 정의한다.
- [x] extension 표시 이름과 설명을 프로토타입 목적에 맞게 설정한다.

### Step 8. Extension Smoke Test Generation

- [x] `test/runTest.ts`를 생성한다.
- [x] `test/suite/extension.test.ts`를 생성한다.
- [x] `test/suite/index.ts`를 생성한다.
- [x] extension activation 또는 command registration을 검증한다.
- [x] 테스트는 VS Code extension test runner 기반으로 작성한다.

### Step 9. Documentation Generation

- [x] `aidlc-docs/construction/uow-001-vscode-extension-scaffold/code/code-generation-summary.md`를 생성한다.
- [x] 생성 파일 목록, 구현 요약, 테스트 범위, 후속 UOW 전달사항을 기록한다.

### Step 10. Generation Progress Update

- [x] 이 계획의 완료된 체크박스를 단계별로 갱신한다.
- [x] `aidlc-docs/aidlc-state.md`에 UOW-001 Code Generation 진행 상태를 반영한다.
- [x] `aidlc-docs/audit.md`에 생성 결과를 기록한다.

## 8. 테스트 계획

UOW-001의 테스트는 Build and Test 단계에서 실행한다. Code Generation 단계에서는 실행 가능한 테스트 구조를 생성하는 데 집중한다.

우선 검증 항목:

- extension이 activate될 수 있다.
- `vscode-md-view.openPreview` command가 등록되어 있다.
- command registration 과정에서 예외가 발생하지 않는다.

## 9. PBT 부분 활성화 적용

프로젝트는 PBT 부분 활성화 상태다. UOW-001에서는 PBT 도구를 직접 추가하지 않는다.

다만 `readExtensionConfig`, `normalizeBoolean`, `normalizeLanguage`는 UOW-007에서 설정 변환 테스트 또는 PBT 후보로 재검토할 수 있도록 순수 함수에 가깝게 유지한다.

## 10. 범위 제외

- Markdown 파일 자동 preview 생성
- Webview panel 생성
- Markdown 렌더링
- scroll sync
- translation UI
- mock provider
- Google Translate 연동
- Marketplace 배포 설정

## 11. 승인 기준

이 계획이 승인되면 Code Generation Part 2에서 위 Step 1부터 Step 10까지 순서대로 실행한다. 실제 애플리케이션 코드는 `/Users/ian/workspace/vscode-md-view` 아래에 생성한다.
