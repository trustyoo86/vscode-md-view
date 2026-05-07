# 요구사항 확인 질문

아래 질문에 답하면 VS Code Markdown Preview 확장 요구사항 분석을 이어갈 수 있습니다. 각 질문의 `[Answer]:` 뒤에 선택지 문자를 입력해 주세요. 선택지가 맞지 않으면 마지막 `X) Other`를 고르고 원하는 내용을 적어 주세요.

## Question 1
초기 버전에서 Markdown 미리보기는 어떤 방식으로 열려야 하나요?

A) Markdown 파일을 열 때 자동으로 오른쪽 옆 그룹에 미리보기를 연다
B) 명령 팔레트 또는 버튼을 눌렀을 때만 오른쪽 옆 그룹에 미리보기를 연다
C) 자동 열기와 수동 열기를 모두 지원하되 설정으로 제어한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
IntelliJ 스타일의 “옆 미리보기”에서 가장 중요한 동기화 동작은 무엇인가요?

A) 편집 내용이 저장 전에도 미리보기에 즉시 반영된다
B) 파일 저장 시점에 미리보기가 갱신된다
C) 커서/스크롤 위치까지 에디터와 미리보기가 동기화된다
D) 초기 버전은 VS Code 기본 Markdown preview 동작을 최대한 활용한다
X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 3
Markdown 렌더링 범위는 어느 수준을 목표로 하나요?

A) VS Code 내장 Markdown preview를 호출하거나 확장하는 수준
B) Webview에서 자체 Markdown 렌더러를 사용한다
C) Mermaid, 코드 하이라이트, 체크박스 등 확장 문법까지 포함한다
D) AI-DLC 문서 확인에 필요한 기본 Markdown 렌더링을 우선한다
X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 4
Google Translate 기반 통역 기능의 1차 사용 흐름은 무엇인가요?

A) 선택한 텍스트를 명령으로 번역해 별도 알림 또는 출력 패널에 보여준다
B) 선택한 텍스트를 번역해 에디터에 삽입하거나 교체한다
C) Markdown preview 안에서 원문과 번역을 함께 보여준다
D) 문서 전체를 번역해 새 Markdown 파일로 생성한다
X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 5
Google Translate 연동 방식은 무엇을 선호하나요?

A) Google Cloud Translation API를 사용하고 사용자가 API 키를 설정한다
B) 브라우저용 Google Translate 페이지 또는 비공식 방식을 사용하지 않고, 우선 API 연동 설계만 한다
C) 초기 버전은 번역 기능을 인터페이스와 설정만 만들고 실제 API 호출은 후속 작업으로 둔다
D) 다른 번역 제공자를 쉽게 바꿀 수 있도록 provider 구조로 설계한다
X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 6
초기 성공 기준은 무엇인가요?

A) 로컬에서 실행 가능한 최소 기능 프로토타입
B) 테스트와 README가 포함된 개발 가능 수준의 MVP
C) VS Code Marketplace 배포를 고려한 첫 버전
D) 구현 전 요구사항, 설계, 작업 단위 문서 완성
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 7
주요 사용자는 누구인가요?

A) 본인 또는 소수 개발자
B) 팀 내부 개발자
C) 공개 배포 대상 VS Code 사용자
D) AI-DLC 문서를 자주 작성하는 개발팀
X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 8
이번 작업에서 특히 중요한 품질 속성은 무엇인가요?

A) 사용성 및 편집 경험
B) 빠른 미리보기 렌더링과 낮은 지연
C) 안정적인 오류 처리와 설정 검증
D) 유지보수성과 테스트 용이성
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 9
Security Baseline 확장 규칙을 이 프로젝트에 적용할까요?

A) Yes - SECURITY 규칙을 blocking constraint로 적용한다
B) No - PoC, 프로토타입, 실험 작업으로 보고 SECURITY 규칙을 건너뛴다
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 10
Property-Based Testing (PBT) 확장 규칙을 이 프로젝트에 적용할까요?

A) Yes - 비즈니스 로직, 데이터 변환, 직렬화, 상태ful 컴포넌트에 PBT 규칙을 적용한다
B) Partial - 순수 함수와 직렬화 round-trip에만 PBT 규칙을 적용한다
C) No - UI 중심 또는 단순 CRUD/통합 계층으로 보고 PBT 규칙을 건너뛴다
X) Other (please describe after [Answer]: tag below)

[Answer]: B

