# UOW-001 NFR 설계 패턴

## 1. 단위 개요

`UOW-001 VS Code 확장 스캐폴드`의 NFR 설계는 확장의 최소 실행 기반이 안정적으로 활성화되고, 후속 UOW가 기능을 덧붙일 수 있는 구조적 경계를 제공하는 데 집중한다.

이 문서는 NFR Requirements에서 정의한 activation 경량화, command 오류 격리, 설정 fallback, disposable lifecycle, logging, 테스트 가능성 요구사항을 구현 설계 패턴으로 변환한다.

## 2. 설계 결정 요약

| 영역 | 설계 결정 |
|---|---|
| Command 오류 격리 | 공통 `safeCommand` wrapper로 try/catch와 logging을 일원화한다. |
| 설정 fallback | `readExtensionConfig` 순수 함수가 기본값 병합과 타입 보정을 담당한다. |
| Logging | `ExtensionLogger` class가 VS Code output channel 생성과 level별 logging을 캡슐화한다. |
| Disposable lifecycle | 모든 disposable을 생성 직후 `context.subscriptions`에 등록한다. |
| Activation lightweight | activation에서는 logger, config, command만 초기화하고 heavy component는 후속 UOW에서 lazy 생성한다. |
| 테스트 검증 | VS Code extension test runner에서 activate와 command 등록을 우선 검증한다. |

## 3. Command 오류 격리 패턴

### 3.1 패턴 이름

`safeCommand` command wrapper pattern

### 3.2 목적

command handler 내부 예외가 VS Code extension host 또는 다른 command registration 흐름으로 전파되지 않게 격리한다. 모든 command 오류 기록 방식을 일관되게 유지하고, 후속 UOW에서 command가 늘어나도 동일한 처리 정책을 재사용한다.

### 3.3 적용 위치

- `src/extension/commands.ts`
- command id: `vscode-md-view.openPreview`

### 3.4 설계 형태

`safeCommand`는 command 이름, logger, 실제 handler를 입력받고, VS Code command callback으로 등록할 수 있는 비동기 함수를 반환한다.

```typescript
function safeCommand(
  commandName: string,
  logger: ExtensionLogger,
  handler: () => Promise<void> | void
): () => Promise<void> {
  return async () => {
    try {
      logger.info(`Command executed: ${commandName}`);
      await handler();
    } catch (error) {
      logger.error(`Command failed: ${commandName}`, error);
    }
  };
}
```

### 3.5 오류 처리 규칙

- handler 내부 예외는 `logger.error`에 기록한다.
- 오류를 다시 throw하지 않는다.
- active editor 없음 같은 예상 가능한 상태는 예외가 아니라 `logger.warn`으로 처리한다.
- 사용자 문서 본문은 오류 context에 포함하지 않는다.

### 3.6 NFR 추적성

- `NFR-REL-001 Command Error Isolation`
- `NFR-SEC-002 No Sensitive Data Logging`
- `BR-004 Active Editor 확인`
- `BR-012 오류 격리`

## 4. 설정 정규화 fallback 패턴

### 4.1 패턴 이름

Pure configuration normalization pattern

### 4.2 목적

VS Code 설정 값이 누락되거나 잘못된 타입으로 저장되어도 확장 activation이 실패하지 않게 한다. 설정 읽기와 정규화를 순수 함수 중심으로 분리해 후속 테스트와 PBT 후보 검토가 가능하도록 한다.

### 4.3 적용 위치

- `src/config/configuration.ts`

### 4.4 설계 형태

`readExtensionConfig`는 VS Code workspace configuration에서 필요한 값을 읽고 `ExtensionConfig` 값 객체를 반환한다. 값이 누락되거나 타입이 맞지 않으면 기본값으로 보정한다.

```typescript
const DEFAULT_EXTENSION_CONFIG: ExtensionConfig = {
  autoOpenPreview: true,
  translationEnabledByDefault: false,
  defaultTargetLanguage: "ko"
};

function readExtensionConfig(configuration: vscode.WorkspaceConfiguration): ExtensionConfig {
  return {
    autoOpenPreview: normalizeBoolean(configuration.get("autoOpenPreview"), true),
    translationEnabledByDefault: normalizeBoolean(
      configuration.get("translation.enabledByDefault"),
      false
    ),
    defaultTargetLanguage: normalizeLanguage(
      configuration.get("translation.defaultTargetLanguage"),
      "ko"
    )
  };
}
```

### 4.5 fallback 규칙

- `autoOpenPreview`가 boolean이 아니면 `true`를 사용한다.
- `translation.enabledByDefault`가 boolean이 아니면 `false`를 사용한다.
- `translation.defaultTargetLanguage`가 빈 문자열 또는 string이 아니면 `ko`를 사용한다.
- 설정 정규화 중 예외가 발생하면 기본 설정 전체를 반환하고 activation은 계속한다.

### 4.6 NFR 추적성

- `NFR-REL-002 Configuration Fallback`
- `NFR-TEST-002 Configuration Test Candidate`
- `BR-006 설정 namespace`
- `BR-007 기본값`
- `BR-008 설정 정규화`
- `BR-013 PBT 후보 유지`

## 5. Output Channel logging 패턴

### 5.1 패턴 이름

Output channel logger facade pattern

### 5.2 목적

VS Code output channel API 사용을 `ExtensionLogger` class로 캡슐화한다. command handler와 activation logic이 output channel 세부 구현에 직접 의존하지 않게 하며, 로그 수준과 민감정보 제한 규칙을 한 곳에서 관리한다.

### 5.3 적용 위치

- `src/logging/ExtensionLogger.ts`

### 5.4 설계 형태

`ExtensionLogger`는 `info`, `warn`, `error`, `dispose`를 제공한다. output channel은 생성 직후 `context.subscriptions`에 등록될 수 있어야 한다.

```typescript
class ExtensionLogger implements vscode.Disposable {
  constructor(private readonly channel: vscode.OutputChannel) {}

  info(message: string, context?: unknown): void;
  warn(message: string, context?: unknown): void;
  error(message: string, error?: unknown): void;
  dispose(): void;
}
```

### 5.5 logging 규칙

- 기록 대상:
  - activation 완료
  - command 실행
  - active editor 없음 같은 복구 가능한 상태
  - command handler 내부 오류
- 금지 대상:
  - 사용자 문서 본문 전체
  - 번역 대상 원문 전문
  - 과도한 debug trace
  - 민감하거나 긴 사용자 데이터

### 5.6 NFR 추적성

- `NFR-SEC-002 No Sensitive Data Logging`
- `NFR-MAINT-001 Clear Module Boundary`
- `BR-011 Output Channel Logger`
- `BR-012 오류 격리`

## 6. Disposable lifecycle 패턴

### 6.1 패턴 이름

Immediate subscription registration pattern

### 6.2 목적

VS Code가 제공하는 extension context lifecycle에 맞춰 command와 output channel disposable이 확장 비활성화 시 자동 정리되도록 한다. 별도 registry를 두지 않아 UOW-001의 스캐폴드 복잡도를 낮춘다.

### 6.3 적용 위치

- `src/extension/activate.ts`
- `src/logging/ExtensionLogger.ts`
- `src/extension/commands.ts`

### 6.4 설계 규칙

- output channel 또는 logger disposable은 생성 직후 `context.subscriptions.push(...)`에 등록한다.
- command disposable은 `registerCommand` 반환 직후 `context.subscriptions.push(...)`에 등록한다.
- command 실행 시점에는 disposable을 새로 등록하지 않는다.
- `activate(context)`는 lifecycle registration을 책임지고, command handler는 업무 실행만 담당한다.

### 6.5 NFR 추적성

- `NFR-REL-003 Disposable Lifecycle`
- `BR-002 Activation Idempotency`

## 7. Activation lightweight 패턴

### 7.1 패턴 이름

Minimal activation and lazy future component pattern

### 7.2 목적

command activation 시 사용자가 체감하는 지연을 줄이고, UOW-001이 후속 UOW의 heavy component를 미리 생성하지 않도록 한다. 스캐폴드 단계에서는 VS Code API wiring과 타입 경계만 준비한다.

### 7.3 activation에서 수행하는 작업

- `ExtensionLogger` 생성
- `vscodeMdView` 설정 읽기와 정규화
- `vscode-md-view.openPreview` command 등록
- 생성된 disposable을 `context.subscriptions`에 등록
- activation 완료 로그 기록

### 7.4 activation에서 수행하지 않는 작업

- Webview panel 생성
- Markdown 렌더링 엔진 초기화
- Mermaid 또는 syntax highlighting 초기화
- sync mapper 계산
- translation provider 초기화
- 외부 네트워크 호출

### 7.5 NFR 추적성

- `NFR-PERF-001 Activation Lightweight`
- `NFR-PERF-002 Command Handler Minimal Work`
- `NFR-SEC-001 No External Network`
- `BR-001 Command Activation`

## 8. 테스트 검증 패턴

### 8.1 패턴 이름

Extension host smoke verification pattern

### 8.2 목적

UOW-001의 핵심 위험은 순수 비즈니스 로직보다 VS Code extension host wiring이다. 따라서 초기 테스트는 extension test runner를 사용해 activation과 command registration이 정상 동작하는지 확인한다.

### 8.3 우선 검증 포인트

- 확장 패키지가 VS Code extension host에서 activate될 수 있다.
- `vscode-md-view.openPreview` command가 등록되어 있다.
- command registration 과정에서 activation 예외가 발생하지 않는다.

### 8.4 후속 검증 후보

- active editor 없는 command 실행의 graceful handling은 UOW-001 Code Generation 또는 UOW-002에서 추가 검증할 수 있다.
- `readExtensionConfig` 기본값 보정 테스트는 UOW-007에서 unit test 또는 PBT 후보로 재검토한다.

### 8.5 NFR 추적성

- `NFR-TEST-001 Extension Test Runner`
- `NFR-TEST-002 Configuration Test Candidate`

## 9. PBT 부분 활성화 적용 기록

프로젝트는 Property-Based Testing을 부분 활성화했다. UOW-001 NFR Requirements와 사용자 답변에 따라 이 UOW에는 PBT 도구를 직접 연결하지 않는다.

현재 단계에서 blocking PBT finding은 없다. 다만 `readExtensionConfig`는 설정 변환 테스트가 쉬운 순수 함수 경계를 유지해야 하며, UOW-007에서 다음 후보를 재검토한다.

- boolean 설정 타입 보정
- 누락 설정 기본값 병합
- 빈 target language fallback
- 잘못된 중첩 설정 값 처리

## 10. 산출물 검증 메모

- Mermaid 다이어그램은 포함하지 않았다.
- ASCII 다이어그램은 포함하지 않았다.
- Markdown 표와 TypeScript 코드 블록만 사용했다.
- 사용자 문서 본문 logging을 금지하는 보안 규칙을 설계에 반영했다.
