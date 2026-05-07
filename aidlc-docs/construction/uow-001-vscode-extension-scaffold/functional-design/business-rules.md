# UOW-001 비즈니스 규칙

## 1. Activation 규칙

### BR-001 Command Activation

- 확장은 초기 스캐폴드 단계에서 command activation 중심으로 활성화된다.
- `activationEvents`에는 `onCommand:vscode-md-view.openPreview`를 포함한다.
- Markdown 파일 자동 활성화는 UOW-002에서 추가할 수 있다.

### BR-002 Activation Idempotency

- `activate(context)`는 한 번 호출된 뒤 command, logger, configuration helper가 중복 등록되지 않도록 VS Code extension context의 subscription 모델을 사용한다.
- 여러 번 command를 실행해도 output channel이나 disposable이 무한히 누적되지 않아야 한다.

## 2. Command 규칙

### BR-003 최소 command

- UOW-001에서 등록하는 최소 command는 `vscode-md-view.openPreview` 하나다.
- preview 새로고침과 번역 토글 command는 UOW-006에서 확장한다.

### BR-004 Active Editor 확인

- command 실행 시 active editor가 없으면 preview 생성 시도를 하지 않는다.
- active editor가 없을 때는 오류로 확장을 중단하지 않고 안내 가능한 메시지와 로그를 남긴다.

### BR-005 Markdown 여부 판단 위임

- UOW-001은 현재 문서 정보를 확인할 수 있지만 Markdown preview 대상 판별의 최종 규칙은 UOW-002 `PreviewManager`에서 정의한다.
- UOW-001 command handler는 후속 연결 지점을 열어 두는 수준으로 제한한다.

## 3. Configuration 규칙

### BR-006 설정 namespace

- 설정 namespace는 `vscodeMdView`를 사용한다.
- 초기 설정 키는 다음과 같다.
  - `vscodeMdView.autoOpenPreview`
  - `vscodeMdView.translation.enabledByDefault`
  - `vscodeMdView.translation.defaultTargetLanguage`

### BR-007 기본값

- `autoOpenPreview` 기본값은 `true`다.
- `translation.enabledByDefault` 기본값은 `false`다.
- `translation.defaultTargetLanguage` 기본값은 `ko`다.

### BR-008 설정 정규화

- 설정 값이 누락되면 기본값을 사용한다.
- 타입이 맞지 않는 값은 기본값으로 보정한다.
- 설정 정규화 실패는 확장 활성화 실패로 이어지지 않아야 한다.

## 4. Type 규칙

### BR-009 공통 타입 선등록

- 후속 UOW와의 계약을 위해 `src/types.ts`에 주요 공통 타입을 먼저 정의한다.
- 포함 타입:
  - `ExtensionConfig`
  - `PreviewSession`
  - `PreviewAnchor`
  - `SyncTarget`
  - `TranslationRequest`
  - `TranslationResult`

### BR-010 타입 확장성

- UOW-001에서 정의한 타입은 후속 UOW에서 필드를 추가할 수 있지만, 기존 필드 의미를 바꾸지 않는다.
- 구현 단계에서 VS Code API 타입과 직접 결합이 필요한 경우 wrapper 타입을 우선 고려한다.

## 5. Logging 및 오류 처리 규칙

### BR-011 Output Channel Logger

- 초기 logging은 VS Code output channel 기반 `ExtensionLogger`로 설계한다.
- logger는 `info`, `warn`, `error` 수준을 제공한다.

### BR-012 오류 격리

- command handler 내부 오류는 try/catch로 잡고 logger에 기록한다.
- 복구 가능한 오류는 사용자 작업을 중단하지 않는다.
- 예상 가능한 사용자 상태 오류, 예를 들어 active editor 없음은 `warn` 수준으로 기록한다.

## 6. PBT 관련 규칙

### BR-013 PBT 후보 유지

- UOW-001의 설정 정규화는 UOW-007에서 PBT 후보로 검토한다.
- 현재 Functional Design 단계에서는 PBT 세부 테스트를 만들지 않고, 설정 기본값 병합과 타입 보정이 테스트 가능한 순수 함수가 되도록 경계를 유지한다.
