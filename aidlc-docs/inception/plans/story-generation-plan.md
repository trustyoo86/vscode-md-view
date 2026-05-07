# 사용자 스토리 생성 계획

## 1. 목적

이 계획은 VS Code Markdown Preview 확장 요구사항을 사용자 중심 스토리와 페르소나로 변환하기 위한 절차를 정의한다. 생성될 산출물은 `aidlc-docs/inception/user-stories/stories.md`와 `aidlc-docs/inception/user-stories/personas.md`이다.

## 2. 입력 산출물

- `aidlc-docs/inception/requirements/requirements.md`
- `aidlc-docs/inception/requirements/requirement-verification-questions.md`
- `aidlc-docs/inception/plans/user-stories-assessment.md`

## 3. 권장 접근 방식

이 프로젝트에는 **사용자 여정 기반 + 기능 기반 혼합 접근**을 권장한다.

- 사용자 여정 기반: Markdown 파일 열기부터 preview 확인, 동기화, 번역 보기까지 자연스러운 작성 흐름을 보존한다.
- 기능 기반: 자동 preview, 렌더링, 동기화, 번역 UI, 설정이라는 구현 가능한 기능 경계를 유지한다.

## 4. 대안별 장단점

### 4.1 사용자 여정 기반

- **장점**: 실제 문서 작성 흐름과 인수 기준을 자연스럽게 표현한다.
- **단점**: 기술 컴포넌트별 작업 분해와 바로 연결하기 어렵다.

### 4.2 기능 기반

- **장점**: 자동 preview, 렌더링, 번역 UI처럼 구현 단위와 연결하기 쉽다.
- **단점**: 전체 사용자 경험이 조각나 보일 수 있다.

### 4.3 페르소나 기반

- **장점**: AI-DLC 문서 작성자, 일반 Markdown 작성자, 번역 확인 사용자의 차이를 드러낼 수 있다.
- **단점**: 초기 프로토타입에는 페르소나 수가 과해질 수 있다.

### 4.4 도메인 기반

- **장점**: 문서 작성, preview, 번역, 설정 도메인을 명확히 구분한다.
- **단점**: 사용자 가치보다 시스템 영역 중심으로 흐를 수 있다.

### 4.5 에픽 기반

- **장점**: 큰 기능을 에픽과 하위 스토리로 구조화할 수 있다.
- **단점**: 초기 최소 프로토타입에는 문서 구조가 무거워질 수 있다.

## 5. 실행 체크리스트

- [x] 요구사항 문서를 읽고 핵심 사용자 흐름을 추출한다.
- [x] 페르소나 후보를 도출한다.
- [x] 답변된 계획 질문을 반영해 스토리 분해 방식을 확정한다.
- [x] `personas.md`에 사용자 원형, 목표, 불편함, 성공 기준을 작성한다.
- [x] `stories.md`에 INVEST 기준을 따르는 사용자 스토리를 작성한다.
- [x] 각 스토리에 인수 기준을 포함한다.
- [x] 각 스토리를 관련 페르소나와 요구사항 ID에 매핑한다.
- [x] 스토리 크기가 너무 크면 더 작은 스토리로 나눈다.
- [x] PBT 부분 활성화 결정에 따라 위치 매핑, 설정 변환, provider 구조 관련 테스트 가능 속성을 스토리 인수 기준에 반영한다.
- [x] 생성 산출물을 검토하고 User Stories 단계 완료 메시지를 준비한다.

## 6. 필수 산출물

- [x] `aidlc-docs/inception/user-stories/personas.md` 생성
- [x] `aidlc-docs/inception/user-stories/stories.md` 생성
- [x] 스토리가 Independent, Negotiable, Valuable, Estimable, Small, Testable 기준을 만족하는지 확인
- [x] 모든 스토리에 인수 기준 포함
- [x] 페르소나와 스토리 매핑 포함

## 7. 스토리 작성 원칙

- 사용자 가치를 먼저 쓰고 구현 세부사항은 필요한 만큼만 연결한다.
- 초기 프로토타입 범위를 벗어나는 실제 Google Cloud Translation API 호출은 후속 고려사항으로 분리한다.
- VS Code Marketplace 배포 품질은 초기 범위가 아니므로 MVP 이후 확장 후보로 둔다.
- 번역 기능은 preview 안 원문/번역 표시 경험과 provider 구조 준비에 집중한다.
- 자동 preview는 사용자가 Markdown 문서를 여는 즉시 체감할 수 있는 핵심 스토리로 둔다.

## 8. 계획 질문

아래 질문의 `[Answer]:` 뒤에 선택지 문자를 입력해 주세요. 선택지가 맞지 않으면 마지막 `X) Other`를 고르고 원하는 내용을 적어 주세요.

## Question 1
스토리 분해 방식은 무엇을 선호하나요?

A) 사용자 여정 기반으로 Markdown 작성 흐름을 따라 구성한다
B) 기능 기반으로 자동 preview, 동기화, 렌더링, 번역, 설정을 나눠 구성한다
C) 사용자 여정 기반과 기능 기반을 혼합한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
초기 프로토타입의 핵심 페르소나는 누구로 둘까요?

A) AI-DLC 문서를 자주 작성하는 개발자
B) 일반 Markdown 문서를 작성하는 VS Code 사용자
C) 외국어 문서를 읽거나 번역을 함께 확인하는 개발자
D) 위 세 사용자를 모두 포함하되 AI-DLC 문서 작성자를 1순위로 둔다
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 3
사용자 스토리의 인수 기준은 어느 정도 구체적으로 작성할까요?

A) 프로토타입 확인에 필요한 핵심 동작 중심으로 간결하게 작성한다
B) QA가 바로 테스트할 수 있을 정도로 상세히 작성한다
C) 핵심 스토리는 상세히, 후속 후보 스토리는 간결하게 작성한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4
번역 기능 스토리는 초기 범위에서 어느 수준까지 포함할까요?

A) preview 안 원문/번역 표시 UI와 mock provider까지만 포함한다
B) provider 인터페이스와 설정 구조까지 포함하되 실제 API 호출은 제외한다
C) Google Cloud Translation API 실제 호출까지 포함한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5
스토리 우선순위 표현이 필요할까요?

A) 예, Must/Should/Could로 간단히 표시한다
B) 예, MVP와 후속 후보로만 구분한다
C) 아니오, User Stories 단계에서는 우선순위 없이 사용자 가치와 인수 기준만 작성한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## 9. 승인 기준

계획 질문이 모두 답변되고 모호성이 해소되면, 이 계획을 기준으로 사용자 스토리와 페르소나를 생성한다. 계획 승인 후에는 이 문서의 체크리스트 순서대로 산출물을 생성하고 완료된 항목을 즉시 `[x]`로 갱신한다.
