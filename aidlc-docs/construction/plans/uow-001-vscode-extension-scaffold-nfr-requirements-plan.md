# UOW-001 NFR 요구사항 계획 - VS Code 확장 스캐폴드

## 1. 목적

이 계획은 `UOW-001 VS Code 확장 스캐폴드`의 비기능 요구사항과 기술 스택 결정을 도출하기 위한 절차를 정의한다. 이 단위는 확장 activation, command 등록, typed configuration, 공통 타입, output channel logging을 포함한다.

## 2. 입력 산출물

- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/functional-design/business-logic-model.md`
- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/functional-design/business-rules.md`
- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/functional-design/domain-entities.md`
- `aidlc-docs/construction/uow-001-vscode-extension-scaffold/functional-design/frontend-components.md`
- `aidlc-docs/inception/application-design/unit-of-work.md`

## 3. NFR 분석 범위

### 포함 범위

- 확장 activation 지연
- command handler 안정성
- 설정 정규화 신뢰성
- output channel logging 정책
- TypeScript, VS Code API, 테스트 도구 선택
- UOW-007로 전달할 설정 정규화 PBT 후보

### 제외 범위

- Webview 렌더링 성능
- Markdown 문서 대용량 처리
- scroll sync 알고리즘 성능
- 번역 provider 네트워크 보안
- Marketplace 배포 운영 요구

## 4. 실행 체크리스트

- [x] Functional Design 산출물을 읽고 UOW-001의 NFR 관심사를 추출한다.
- [x] activation, command, 설정, logging의 성능/안정성 요구를 정의한다.
- [x] 보안 및 개인정보 범위가 초기 스캐폴드에 미치는 영향을 판단한다.
- [x] TypeScript, VS Code API, 테스트 도구, PBT 후보 도구 결정을 정리한다.
- [x] `nfr-requirements.md`를 생성한다.
- [x] `tech-stack-decisions.md`를 생성한다.
- [x] PBT 부분 활성화 규칙의 적용 후보를 기록한다.

## 5. 필수 산출물

- [x] `aidlc-docs/construction/uow-001-vscode-extension-scaffold/nfr-requirements/nfr-requirements.md`
- [x] `aidlc-docs/construction/uow-001-vscode-extension-scaffold/nfr-requirements/tech-stack-decisions.md`

## 6. NFR 요구사항 질문

아래 질문의 `[Answer]:` 뒤에 선택지 문자를 입력해 주세요. 선택지가 맞지 않으면 마지막 `X) Other`를 고르고 원하는 내용을 적어 주세요.

## Question 1
확장 activation 성능 목표는 어느 수준으로 둘까요?

A) command 실행 시 사용자가 지연을 거의 느끼지 않도록 경량 초기화만 수행한다
B) 초기에는 성능 목표를 엄격히 두지 않고 구조 명확성을 우선한다
C) activation 단계에서 모든 컴포넌트를 미리 생성해 후속 command 응답성을 우선한다
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 2
command handler 오류 처리 정책은 어느 수준으로 둘까요?

A) 모든 command handler는 try/catch로 감싸고 output channel에 오류를 기록한다
B) 예상 가능한 오류만 처리하고 나머지는 VS Code 기본 오류 처리에 맡긴다
C) UOW-001에서는 오류 처리 정책만 문서화하고 구현은 후속 단계로 둔다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
설정 정규화에 대한 신뢰성 요구는 어느 수준으로 둘까요?

A) 잘못된 설정 값은 항상 기본값으로 보정하고 확장 활성화를 계속한다
B) 잘못된 설정 값이면 사용자에게 경고하고 해당 기능을 비활성화한다
C) 설정 오류를 엄격히 실패로 처리해 문제를 빠르게 드러낸다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4
초기 테스트 도구는 무엇을 기준으로 결정할까요?

A) TypeScript 단위 테스트에 Vitest를 사용한다
B) VS Code extension test runner 중심으로 시작한다
C) 초기에는 테스트 도구 결정을 Code Generation 단계로 미룬다
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 5
PBT 부분 활성화에 따른 도구 후보는 어떻게 둘까요?

A) TypeScript PBT 도구로 `fast-check`를 후보로 명시한다
B) PBT 도구는 NFR Design에서 다시 결정하고 지금은 후보 없이 요구만 둔다
C) UOW-001에는 PBT 후보를 연결하지 않는다
X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 6
초기 logging 출력 수준은 어떻게 둘까요?

A) activation, command 실행, 복구 가능한 오류만 output channel에 기록한다
B) 디버깅을 위해 모든 주요 흐름을 상세히 기록한다
C) 사용자에게 보이는 알림 위주로 기록하고 output channel은 최소화한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## 7. 승인 기준

모든 질문에 답변하고 모호성이 해소되면 이 계획을 기준으로 UOW-001 NFR Requirements 산출물을 생성한다.
