# UOW-001 NFR 논리 컴포넌트

## 1. 목적

이 문서는 `UOW-001 VS Code 확장 스캐폴드`에서 NFR 설계를 충족하기 위해 필요한 논리 컴포넌트와 컴포넌트 간 책임 경계를 정의한다.

UOW-001은 실제 Markdown preview 렌더링보다 extension activation, command registration, configuration normalization, logging, lifecycle registration을 담당한다.

## 2. 논리 컴포넌트 요약

| 컴포넌트 | 주요 책임 | 주요 NFR |
|---|---|---|
| `ExtensionEntrypoint` | activation orchestration, dependency wiring, lifecycle registration | activation lightweight, disposable lifecycle |
| `CommandRegistry` | command 등록, `safeCommand` wrapper 적용 | command error isolation |
| `PreviewOpenCommandHandler` | active editor 확인, 후속 preview 연결 지점 제공 | minimal command work, recoverable state handling |
| `ConfigurationReader` | VS Code 설정 읽기와 fallback 정규화 | configuration fallback, testability |
| `ExtensionLogger` | output channel logging facade | diagnostic logging, sensitive data protection |
| `CommonTypes` | 후속 UOW와 공유하는 TypeScript 계약 | maintainability, typed contracts |
| `ExtensionSmokeTests` | activation과 command registration 검증 | extension test runner verification |

## 3. ExtensionEntrypoint

### 3.1 구현 후보

- `src/extension/activate.ts`

### 3.2 책임

- VS Code `activate(context)` export를 제공한다.
- `ExtensionLogger`를 생성한다.
- `ConfigurationReader`를 통해 `ExtensionConfig`를 읽는다.
- `CommandRegistry`에 command 등록을 위임한다.
- 생성된 disposable을 `context.subscriptions`에 즉시 등록한다.
- activation 완료 상태를 `info` 수준으로 기록한다.

### 3.3 제외 책임

- Webview panel 생성
- Markdown 렌더링
- scroll sync 계산
- translation provider 초기화
- 외부 네트워크 호출

### 3.4 입력과 출력

| 구분 | 내용 |
|---|---|
| 입력 | `vscode.ExtensionContext` |
| 출력 | 없음 |
| 부수효과 | command 등록, output channel 생성, subscriptions 등록 |

### 3.5 실패 처리

activation에서 설정 읽기 중 오류가 발생해도 기본 설정으로 fallback한다. command 등록 자체가 실패하면 logger에 오류를 기록하고 예외 전파 여부는 VS Code extension host의 기본 흐름을 따른다. UOW-001 Code Generation에서는 activation 실패를 숨기지 않고 진단 가능하게 유지한다.

## 4. CommandRegistry

### 4.1 구현 후보

- `src/extension/commands.ts`

### 4.2 책임

- `vscode-md-view.openPreview` command를 등록한다.
- 모든 command handler에 `safeCommand` wrapper를 적용한다.
- command disposable을 반환해 `ExtensionEntrypoint`가 `context.subscriptions`에 등록할 수 있게 한다.

### 4.3 주요 함수 후보

```typescript
function registerCommands(dependencies: CommandDependencies): vscode.Disposable[];

function safeCommand(
  commandName: string,
  logger: ExtensionLogger,
  handler: () => Promise<void> | void
): () => Promise<void>;
```

### 4.4 의존성

| 의존 대상 | 사용 목적 |
|---|---|
| VS Code `commands` API | command registration |
| `ExtensionLogger` | command 실행과 오류 기록 |
| `PreviewOpenCommandHandler` | 실제 command 동작 위임 |

### 4.5 NFR 반영

- command handler 예외를 `safeCommand`에서 잡는다.
- command 실행 로그는 command 이름 중심으로 남긴다.
- 문서 본문은 logging context에 포함하지 않는다.

## 5. PreviewOpenCommandHandler

### 5.1 구현 후보

- `src/extension/commands.ts`

### 5.2 책임

- 현재 active editor가 있는지 확인한다.
- active editor가 없으면 `warn` 로그를 남기고 종료한다.
- UOW-001에서는 실제 preview 생성 대신 후속 `PreviewManager` 연결 지점을 남긴다.

### 5.3 제외 책임

- Markdown 여부 최종 판별
- Webview panel lifecycle
- preview refresh
- 번역 panel 표시

### 5.4 실패 처리

active editor 없음은 오류가 아니라 복구 가능한 상태다. 예외가 발생하면 `safeCommand`가 처리한다.

## 6. ConfigurationReader

### 6.1 구현 후보

- `src/config/configuration.ts`

### 6.2 책임

- `vscode.workspace.getConfiguration("vscodeMdView")` 결과를 읽는다.
- `ExtensionConfig` 값 객체를 반환한다.
- 누락 값과 잘못된 타입 값을 기본값으로 보정한다.
- 설정 정규화를 테스트 가능한 작은 함수로 분리한다.

### 6.3 주요 함수 후보

```typescript
function readExtensionConfig(
  configuration: vscode.WorkspaceConfiguration
): ExtensionConfig;

function normalizeBoolean(value: unknown, fallback: boolean): boolean;

function normalizeLanguage(value: unknown, fallback: string): string;
```

### 6.4 기본값

| 설정 | 기본값 |
|---|---|
| `autoOpenPreview` | `true` |
| `translation.enabledByDefault` | `false` |
| `translation.defaultTargetLanguage` | `ko` |

### 6.5 테스트 가능성

`normalizeBoolean`과 `normalizeLanguage`는 VS Code API 없이도 검증할 수 있다. UOW-001에서는 PBT를 직접 연결하지 않지만, UOW-007에서 이 함수들을 설정 변환 테스트 후보로 삼는다.

## 7. ExtensionLogger

### 7.1 구현 후보

- `src/logging/ExtensionLogger.ts`

### 7.2 책임

- VS Code output channel을 캡슐화한다.
- `info`, `warn`, `error` method를 제공한다.
- 긴 context 또는 민감한 문서 본문 logging을 피하는 사용 규칙을 제공한다.
- `dispose`를 제공해 `context.subscriptions`에 등록 가능하게 한다.

### 7.3 주요 API 후보

```typescript
class ExtensionLogger implements vscode.Disposable {
  info(message: string, context?: unknown): void;
  warn(message: string, context?: unknown): void;
  error(message: string, error?: unknown): void;
  dispose(): void;
}
```

### 7.4 로그 포맷 원칙

- 로그 level과 message를 포함한다.
- command 이름과 상태 중심으로 기록한다.
- 오류 객체는 message와 stack이 있으면 진단용으로 기록한다.
- 사용자 문서 본문은 기록하지 않는다.

## 8. CommonTypes

### 8.1 구현 후보

- `src/types.ts`

### 8.2 책임

후속 UOW와 공유할 타입 계약을 선등록한다.

### 8.3 타입 후보

- `ExtensionConfig`
- `PreviewSession`
- `PreviewAnchor`
- `SyncTarget`
- `TranslationRequest`
- `TranslationResult`
- `ExtensionCommand`

### 8.4 유지보수 규칙

- 후속 UOW는 필드를 추가할 수 있다.
- 기존 필드의 의미는 임의로 변경하지 않는다.
- VS Code API와 강결합되는 필드는 wrapper 타입을 우선 고려한다.

## 9. ExtensionSmokeTests

### 9.1 구현 후보

- VS Code extension test runner 기반 test suite
- 구체 파일 경로는 Code Generation에서 프로젝트 scaffold와 함께 확정한다.

### 9.2 우선 검증 항목

- extension이 activate될 수 있다.
- `vscode-md-view.openPreview` command가 등록되어 있다.
- command registration 과정에서 예외가 발생하지 않는다.

### 9.3 후속 검증 후보

- active editor 없는 command 실행 처리
- 설정 기본값 fallback unit test
- 설정 변환 PBT 후보

## 10. 컴포넌트 의존 관계

텍스트 표현:

- `ExtensionEntrypoint`는 `ConfigurationReader`, `ExtensionLogger`, `CommandRegistry`를 사용한다.
- `CommandRegistry`는 `safeCommand`와 `PreviewOpenCommandHandler`를 사용한다.
- `PreviewOpenCommandHandler`는 VS Code active editor API와 `ExtensionLogger`를 사용한다.
- `ConfigurationReader`는 `ExtensionConfig` 타입을 반환한다.
- `ExtensionSmokeTests`는 extension activation과 command registration의 외부 관찰 결과를 검증한다.

## 11. 파일 구조 후보

```text
package.json
tsconfig.json
src/extension/activate.ts
src/extension/commands.ts
src/config/configuration.ts
src/logging/ExtensionLogger.ts
src/types.ts
```

## 12. NFR 적용 범위와 제외 범위

### 적용 범위

- activation 경량화
- command 오류 격리
- 설정 fallback
- output channel logging
- disposable lifecycle
- extension host smoke verification

### 제외 범위

- Webview 렌더링 보안
- Markdown 렌더링 성능
- scroll sync throttle/debounce
- 번역 provider retry 또는 circuit breaker
- Google Translate API key 관리

## 13. 산출물 검증 메모

- Mermaid 다이어그램은 포함하지 않았다.
- ASCII 다이어그램은 포함하지 않았다.
- Markdown 표와 TypeScript 코드 블록만 사용했다.
- 모든 AI-DLC 산출물 본문은 한글로 작성했다.
