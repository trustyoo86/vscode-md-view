# 작업 단위 생성 계획

## 1. 목적

이 계획은 VS Code Markdown Preview 확장을 개발 가능한 작업 단위로 분해하기 위한 절차를 정의한다. 이 프로젝트는 그린필드 VS Code 확장이므로 독립 배포 서비스가 아니라 하나의 확장 패키지 안에서 기능별 모듈과 작업 단위를 나누는 방식을 기본 후보로 둔다.

## 2. 입력 산출물

- `aidlc-docs/inception/requirements/requirements.md`
- `aidlc-docs/inception/user-stories/stories.md`
- `aidlc-docs/inception/application-design/application-design.md`
- `aidlc-docs/inception/application-design/components.md`
- `aidlc-docs/inception/application-design/component-methods.md`
- `aidlc-docs/inception/application-design/component-dependency.md`
- `aidlc-docs/inception/plans/execution-plan.md`

## 3. 분해 원칙 후보

- 사용자 가치가 먼저 검증되는 순서로 작업 단위를 둔다.
- VS Code 확장 스캐폴드와 자동 preview를 선행 단위로 둔다.
- 자체 Webview 렌더링, sync, 번역 UI는 별도 작업 단위로 둔다.
- 테스트와 PBT 후보는 후속 NFR Design과 Code Generation에서 실현 가능하도록 별도 단위로 추적한다.
- 애플리케이션 코드는 워크스페이스 루트에 두고, `aidlc-docs/`에는 문서만 둔다.

## 4. 예상 작업 단위 후보

| 후보 | 설명 |
|---|---|
| UOW-001 확장 스캐폴드 | TypeScript 기반 VS Code extension 기본 구조, package metadata, activation wiring |
| UOW-002 자동 preview 관리 | Markdown 파일 감지, 오른쪽 Webview preview 자동 열기, 중복 방지 |
| UOW-003 Webview Markdown 렌더링 | MarkdownRenderer, HTML shell, 코드 블록, 체크박스, Mermaid hook |
| UOW-004 위치 동기화 | SyncMapper, anchor 생성/적용, Webview scroll message |
| UOW-005 번역 UI와 mock provider | TranslationPanelController, TranslationProvider, Webview 번역 영역 |
| UOW-006 명령과 설정 | VS Code command, configuration, 기본값 처리 |
| UOW-007 빌드와 테스트 기반 | TypeScript build, unit test, PBT 후보 준비 |

## 5. 실행 체크리스트

- [x] 요구사항, 스토리, 애플리케이션 설계에서 기능 경계를 추출한다.
- [x] 작업 단위 분해 방식을 확정한다.
- [x] 각 작업 단위의 책임과 포함 컴포넌트를 정의한다.
- [x] 작업 단위 간 의존성을 정의한다.
- [x] 모든 사용자 스토리를 최소 하나의 작업 단위에 매핑한다.
- [x] 그린필드 코드 구성 전략을 `unit-of-work.md`에 기록한다.
- [x] `aidlc-docs/inception/application-design/unit-of-work.md`를 생성한다.
- [x] `aidlc-docs/inception/application-design/unit-of-work-dependency.md`를 생성한다.
- [x] `aidlc-docs/inception/application-design/unit-of-work-story-map.md`를 생성한다.
- [x] 작업 단위 경계와 의존성의 완전성을 검증한다.

## 6. 필수 산출물

- [x] `aidlc-docs/inception/application-design/unit-of-work.md`
- [x] `aidlc-docs/inception/application-design/unit-of-work-dependency.md`
- [x] `aidlc-docs/inception/application-design/unit-of-work-story-map.md`

## 7. 작업 단위 분해 질문

아래 질문의 `[Answer]:` 뒤에 선택지 문자를 입력해 주세요. 선택지가 맞지 않으면 마지막 `X) Other`를 고르고 원하는 내용을 적어 주세요.

## Question 1
작업 단위 분해 방식은 무엇을 선호하나요?

A) 사용자 가치 검증 순서 기준으로 스캐폴드, 자동 preview, 렌더링, 동기화, 번역, 설정, 테스트 순서로 나눈다
B) 컴포넌트 기준으로 PreviewManager, MarkdownRenderer, SyncMapper, Translation, Extension wiring을 나눈다
C) MVP와 후속 후보 기준으로 Must 단위와 Should/Could 단위를 나눈다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
초기 구현 단위에서 번역 기능은 어디까지 포함할까요?

A) 별도 작업 단위로 두되 mock provider와 preview UI까지만 포함한다
B) 자동 preview나 Webview 렌더링 단위 안에 작은 하위 작업으로 포함한다
C) 초기 작업 단위에서는 제외하고 후속 후보로만 둔다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
코드 구성 전략은 무엇을 선호하나요?

A) 단일 VS Code extension 패키지 안에서 `src/extension`, `src/preview`, `src/rendering`, `src/sync`, `src/translation`처럼 모듈을 나눈다
B) 기능별 package/workspace로 분리한다
C) 초기에는 단일 `src` 안에 단순 파일 구조로 시작하고 후속 리팩터링한다
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4
작업 단위 간 의존성은 어떤 순서로 두는 것이 좋을까요?

A) 스캐폴드 → 자동 preview → Webview 렌더링 → 동기화 → 번역 UI → 설정/명령 → 테스트
B) 스캐폴드 → 설정/명령 → 자동 preview → Webview 렌더링 → 동기화/번역 병렬 → 테스트
C) 스캐폴드 → Webview 렌더링 → 자동 preview → 동기화 → 번역 UI → 테스트
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5
테스트와 PBT 후보는 작업 단위에서 어떻게 다룰까요?

A) 별도 테스트 작업 단위로 둔다
B) 각 기능 작업 단위 안의 완료 기준으로 포함한다
C) 위치 매핑과 설정 변환만 테스트 작업 단위에 포함하고 나머지는 후속 단계로 둔다
X) Other (please describe after [Answer]: tag below)

[Answer]: C

## 8. 승인 기준

모든 질문에 답변하고 모호성이 해소되면 이 계획을 기준으로 작업 단위 산출물을 생성한다. 생성 산출물은 `unit-of-work.md`, `unit-of-work-dependency.md`, `unit-of-work-story-map.md`이다.
