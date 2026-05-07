# UOW-001 기능 설계 계획 - VS Code 확장 스캐폴드

## 1. 목적

이 계획은 `UOW-001 VS Code 확장 스캐폴드`의 Functional Design을 생성하기 위한 절차를 정의한다. 이 단위는 VS Code 확장의 최소 실행 기반, activation wiring, 기본 command, 공통 타입, 초기 logging 경계를 다룬다.

## 2. 입력 산출물

- `aidlc-docs/inception/application-design/unit-of-work.md`
- `aidlc-docs/inception/application-design/unit-of-work-dependency.md`
- `aidlc-docs/inception/application-design/unit-of-work-story-map.md`
- `aidlc-docs/inception/application-design/application-design.md`
- `aidlc-docs/inception/application-design/component-methods.md`
- `aidlc-docs/inception/user-stories/stories.md`

## 3. 단위 범위

### 포함 범위

- VS Code extension package 기본 구조
- TypeScript 프로젝트 기본 설정
- `activate`와 `deactivate` 진입점
- 최소 command 등록
- `ExtensionLogger` 초기 형태
- 공통 타입 파일 초안

### 제외 범위

- Markdown 자동 preview 상세 구현
- Webview Markdown 렌더링
- 위치 동기화 알고리즘
- 번역 UI와 mock provider
- 상세 테스트/PBT 구현

## 4. 실행 체크리스트

- [x] UOW-001의 사용자 가치와 완료 기준을 확인한다.
- [x] extension activation 흐름을 정의한다.
- [x] 최소 command와 command handler 책임을 정의한다.
- [x] 초기 설정 읽기 위치와 typed config 전달 방식을 정의한다.
- [x] 공통 타입의 최소 범위를 정의한다.
- [x] ExtensionLogger의 오류 처리 정책을 정의한다.
- [x] `business-logic-model.md`를 생성한다.
- [x] `business-rules.md`를 생성한다.
- [x] `domain-entities.md`를 생성한다.
- [x] UI 성격의 extension command 흐름을 위해 `frontend-components.md`를 생성한다.
- [x] Functional Design 산출물의 요구사항 및 UOW 추적을 검증한다.

## 5. 필수 산출물

- [x] `aidlc-docs/construction/uow-001-vscode-extension-scaffold/functional-design/business-logic-model.md`
- [x] `aidlc-docs/construction/uow-001-vscode-extension-scaffold/functional-design/business-rules.md`
- [x] `aidlc-docs/construction/uow-001-vscode-extension-scaffold/functional-design/domain-entities.md`
- [x] `aidlc-docs/construction/uow-001-vscode-extension-scaffold/functional-design/frontend-components.md`

## 6. 기능 설계 질문

아래 질문의 `[Answer]:` 뒤에 선택지 문자를 입력해 주세요. 선택지가 맞지 않으면 마지막 `X) Other`를 고르고 원하는 내용을 적어 주세요.

## Question 1
초기 extension activation 방식은 무엇을 기준으로 설계할까요?

A) Markdown 파일이 열릴 때 활성화되도록 `onLanguage:markdown` 중심으로 설계한다
B) 명령 실행 시 활성화되도록 command activation 중심으로 설계한다
C) `onLanguage:markdown`과 command activation을 함께 등록한다
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 2
UOW-001에서 등록할 최소 command는 무엇으로 둘까요?

A) 현재 Markdown preview 열기 command 하나만 둔다
B) preview 열기, preview 새로고침, 번역 토글 command를 모두 등록하되 handler는 placeholder로 둔다
C) command 등록은 UOW-006으로 미루고 activation만 구현한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
초기 설정 읽기는 어느 수준까지 포함할까요?

A) `autoOpenPreview`, `translation.enabledByDefault`, `translation.defaultTargetLanguage`를 typed config로 읽는다
B) `autoOpenPreview`만 읽고 나머지는 UOW-006으로 미룬다
C) 설정 읽기는 UOW-006으로 미루고 기본값 상수만 둔다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4
공통 타입 파일에는 어떤 범위까지 포함할까요?

A) `ExtensionConfig`, `PreviewSession`, `PreviewAnchor`, `SyncTarget`, `TranslationRequest`, `TranslationResult`를 모두 둔다
B) UOW-001에서 필요한 `ExtensionConfig`와 command 관련 타입만 둔다
C) 타입 파일은 만들되 세부 타입은 각 후속 UOW에서 추가한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5
초기 오류 처리와 logging은 어떻게 설계할까요?

A) VS Code output channel 기반 `ExtensionLogger`를 만든다
B) `console` 기반 최소 logging만 두고 후속 단계에서 교체한다
C) 오류 처리는 command handler의 try/catch 정책만 문서화한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## 7. 승인 기준

모든 질문에 답변하고 모호성이 해소되면 이 계획을 기준으로 UOW-001 Functional Design 산출물을 생성한다.
