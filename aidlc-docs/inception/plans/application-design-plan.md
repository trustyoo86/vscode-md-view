# 애플리케이션 설계 계획

## 1. 목적

이 계획은 VS Code Markdown Preview 확장의 상위 컴포넌트, 컴포넌트 인터페이스, 서비스 오케스트레이션, 의존성 관계를 정의하기 위한 절차를 설명한다.

## 2. 입력 산출물

- `aidlc-docs/inception/requirements/requirements.md`
- `aidlc-docs/inception/user-stories/stories.md`
- `aidlc-docs/inception/user-stories/personas.md`
- `aidlc-docs/inception/plans/execution-plan.md`

## 3. 설계 범위

Application Design은 상세 구현 로직보다 컴포넌트 경계와 협업 방식을 정한다. 상세 비즈니스 로직, 이벤트 처리 세부 순서, 테스트 케이스는 후속 Functional Design과 NFR Design에서 다룬다.

## 4. 예상 컴포넌트 후보

- **Extension Entrypoint**: VS Code 확장 활성화, 명령 등록, 이벤트 구독 시작
- **Configuration Service**: 확장 설정 읽기, 기본값 병합, 설정 변경 이벤트 처리
- **Preview Manager**: Markdown 문서 감지, preview 열기, 중복 preview 방지, editor group 관리
- **Markdown Renderer Adapter**: VS Code 내장 preview 또는 자체 Webview 렌더링 전략 추상화
- **Sync Mapper**: 에디터 위치와 preview 위치 간 근사 매핑
- **Translation Panel Controller**: preview 안 번역 UI 표시와 토글 상태 관리
- **Translation Provider**: mock provider와 향후 Google Translate provider를 위한 인터페이스
- **Command Controller**: preview 열기, 새로고침, 번역 토글 등 사용자 명령 처리
- **Telemetry/Logging Adapter**: 초기에는 내부 오류 로그 수준으로 제한

## 5. 실행 체크리스트

- [x] 요구사항과 사용자 스토리에서 기능 영역을 추출한다.
- [x] 컴포넌트 후보와 책임을 확정한다.
- [x] 각 컴포넌트의 공개 인터페이스와 주요 입력/출력 타입을 정의한다.
- [x] 서비스 계층과 오케스트레이션 흐름을 정의한다.
- [x] 컴포넌트 의존성 방향과 통신 패턴을 정의한다.
- [x] 렌더링 전략과 번역 provider 범위를 설계 결정으로 기록한다.
- [x] `components.md`를 생성한다.
- [x] `component-methods.md`를 생성한다.
- [x] `services.md`를 생성한다.
- [x] `component-dependency.md`를 생성한다.
- [x] `application-design.md` 통합 문서를 생성한다.
- [x] 설계 완전성과 요구사항 추적을 검증한다.

## 6. 필수 산출물

- [x] `aidlc-docs/inception/application-design/components.md`
- [x] `aidlc-docs/inception/application-design/component-methods.md`
- [x] `aidlc-docs/inception/application-design/services.md`
- [x] `aidlc-docs/inception/application-design/component-dependency.md`
- [x] `aidlc-docs/inception/application-design/application-design.md`

## 7. 설계 질문

아래 질문의 `[Answer]:` 뒤에 선택지 문자를 입력해 주세요. 선택지가 맞지 않으면 마지막 `X) Other`를 고르고 원하는 내용을 적어 주세요.

## Question 1
Markdown preview 렌더링 전략은 무엇을 우선 설계할까요?

A) VS Code 내장 Markdown preview 명령과 기능을 최대한 활용한다
B) 자체 Webview 기반 preview를 설계해 렌더링과 번역 UI를 모두 제어한다
C) 1차는 VS Code 내장 preview 활용, 번역 UI 제약이 크면 자체 Webview로 전환 가능하게 추상화한다
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 2
preview 안 번역 UI는 어느 컴포넌트 경계로 설계할까요?

A) Preview Manager 안의 하위 기능으로 단순하게 둔다
B) Translation Panel Controller와 Translation Provider를 별도 컴포넌트로 분리한다
C) 초기에는 mock UI만 두고 provider 인터페이스는 후속 설계로 미룬다
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 3
커서/스크롤 동기화의 설계 책임은 어디에 둘까요?

A) Preview Manager가 직접 처리한다
B) Sync Mapper 컴포넌트가 위치 계산을 담당하고 Preview Manager가 적용만 한다
C) 초기 프로토타입에서는 동기화 계산을 최소화하고 후속 작업으로 둔다
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 4
컴포넌트 인터페이스 타입은 어느 정도로 엄격하게 정의할까요?

A) TypeScript interface를 기준으로 입력/출력 타입을 명확히 정의한다
B) 문서상 책임과 주요 메서드만 정의하고 타입 세부사항은 구현 때 정한다
C) 핵심 순수 함수와 provider 경계만 엄격히 정의한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5
VS Code 명령과 설정은 어떤 구조로 설계할까요?

A) Command Controller와 Configuration Service를 분리한다
B) Extension Entrypoint에서 명령과 설정을 직접 관리한다
C) 초기에는 직접 관리하되 후속 리팩터링을 고려한다
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 6
초기 설계에서 테스트 가능성을 어느 수준까지 컴포넌트 경계에 반영할까요?

A) Sync Mapper, Configuration Service, Translation Provider를 테스트 가능한 순수 경계로 분리한다
B) 테스트 가능성은 후속 Functional/NFR Design에서만 다룬다
C) PBT 후보인 위치 매핑과 설정 변환만 분리한다
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## 8. 승인 기준

모든 설계 질문에 답변하고 모호성이 해소되면 이 계획을 기준으로 Application Design 산출물을 생성한다. 생성 후에는 `components.md`, `component-methods.md`, `services.md`, `component-dependency.md`, `application-design.md`를 함께 검토한다.
