# UOW-001 NFR 설계 계획 - VS Code 확장 스캐폴드

## 1. 목적

이 계획은 `UOW-001 VS Code 확장 스캐폴드`의 NFR Requirements를 구현 설계 패턴과 논리 컴포넌트로 변환하기 위한 절차를 정의한다.

## 2. 입력 산출물

- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/nfr-requirements/nfr-requirements.md`
- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/nfr-requirements/tech-stack-decisions.md`
- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/functional-design/business-rules.md`
- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/functional-design/domain-entities.md`

## 3. NFR 설계 범위

### 포함 범위

- command handler 오류 격리 패턴
- 설정 정규화 fallback 패턴
- output channel logging component 설계
- disposable lifecycle 관리 패턴
- activation lightweight 패턴
- extension test runner 중심 검증 설계

### 제외 범위

- Webview 렌더링 보안 정책
- Markdown 렌더링 성능 최적화
- scroll sync throttling/debounce
- 번역 provider 회복성 및 retry
- PBT 도구 확정

## 4. 실행 체크리스트

- [x] NFR Requirements 산출물을 읽고 설계 패턴 후보를 도출한다.
- [x] 오류 격리와 command handler wrapper 패턴을 정의한다.
- [x] 설정 정규화와 fallback component 패턴을 정의한다.
- [x] output channel logging 논리 컴포넌트를 정의한다.
- [x] disposable lifecycle 관리 패턴을 정의한다.
- [x] extension test runner 검증 포인트를 정의한다.
- [x] `nfr-design-patterns.md`를 생성한다.
- [x] `logical-components.md`를 생성한다.
- [x] PBT 부분 활성화 규칙의 적용 여부를 기록한다.

## 5. 필수 산출물

- [x] `aidlc-docs/construction/uow-001-vscode-extension-scaffold/nfr-design/nfr-design-patterns.md`
- [x] `aidlc-docs/construction/uow-001-vscode-extension-scaffold/nfr-design/logical-components.md`

## 6. NFR 설계 질문

아래 질문의 `[Answer]:` 뒤에 선택지 문자를 입력해 주세요. 선택지가 맞지 않으면 마지막 `X) Other`를 고르고 원하는 내용을 적어 주세요.

## Question 1
command handler 오류 격리 패턴은 어떻게 설계할까요?

A) 공통 `safeCommand` wrapper로 try/catch와 logging을 일원화한다
B) 각 command handler 내부에서 개별 try/catch를 작성한다
C) UOW-001은 command가 하나뿐이므로 별도 wrapper 없이 단순 처리한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
설정 정규화 fallback은 어떤 컴포넌트로 둘까요?

A) `readExtensionConfig` 순수 함수가 기본값 병합과 타입 보정을 담당한다
B) `ExtensionEntrypoint` 안에서 직접 설정을 읽고 보정한다
C) 설정 정규화는 UOW-006으로 미루고 UOW-001에는 기본값만 둔다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
output channel logger는 어느 정도로 추상화할까요?

A) `ExtensionLogger` class로 output channel 생성과 level별 logging을 캡슐화한다
B) 단순 helper 함수 묶음으로 둔다
C) 구현 단계에서 VS Code API를 직접 호출하도록 문서만 둔다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4
disposable lifecycle 관리는 어떤 패턴으로 설계할까요?

A) 모든 disposable을 `context.subscriptions`에 즉시 등록한다
B) 별도 disposable registry를 둔다
C) UOW-001에서는 command disposable만 등록하고 logger는 별도 관리한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5
activation lightweight를 위한 component 초기화 시점은 어떻게 둘까요?

A) activation에서 logger, config, command만 초기화하고 heavy component는 후속 UOW에서 lazy 생성한다
B) activation에서 모든 예정 컴포넌트 placeholder를 생성한다
C) command 실행 시 모든 초기화를 수행한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 6
VS Code extension test runner 검증 포인트는 무엇을 우선할까요?

A) 확장이 activate되고 command가 등록되는지 검증한다
B) active editor 없는 command 실행까지 검증한다
C) UOW-001에서는 테스트 설계만 기록하고 구현은 Code Generation에서 결정한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## 7. 승인 기준

모든 질문에 답변하고 모호성이 해소되면 이 계획을 기준으로 UOW-001 NFR Design 산출물을 생성한다.
