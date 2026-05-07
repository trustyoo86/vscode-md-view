# VS Code Markdown Preview 확장 요구사항

## 1. 의도 분석 요약

- **사용자 요청**: VS Code에서 Markdown 파일을 열면 IntelliJ처럼 편집기 옆에 미리보기를 보여주는 확장을 개발한다. AI-DLC 등 문서 작성 시 렌더링 결과를 즉시 확인할 수 있어야 하며, Google Translate 기반 통역 기능도 추가한다.
- **요청 유형**: 신규 프로젝트
- **범위 추정**: 다중 컴포넌트. VS Code 확장 진입점, Markdown 미리보기 패널, 렌더링/동기화 로직, 번역 UI/설정 인터페이스가 필요하다.
- **복잡도 추정**: 보통. 미리보기 자동 열기와 커서/스크롤 동기화, 확장 Markdown 렌더링, 번역 기능의 단계적 구현이 포함된다.
- **요구사항 깊이**: 표준. 초기 목표는 로컬 실행 가능한 프로토타입이지만 사용자-facing 확장이며, 향후 공개 배포 가능성이 있어 기능 요구사항과 비기능 요구사항을 명확히 둔다.

## 2. 제품 목표

이 프로젝트의 목표는 Markdown 작성자가 VS Code 안에서 편집과 미리보기를 나란히 보며 문서를 작성할 수 있도록 하는 확장을 제공하는 것이다. 초기 버전은 로컬에서 실행 가능한 최소 기능 프로토타입을 목표로 하며, 공개 배포 대상 VS Code 사용자도 사용할 수 있는 UX 방향을 전제로 한다.

특히 AI-DLC 문서처럼 Markdown 구조, Mermaid, 코드 블록, 체크박스가 자주 등장하는 문서를 작성할 때 렌더링 결과를 즉시 확인할 수 있어야 한다. 번역 기능은 원문과 번역을 preview 안에서 함께 볼 수 있는 경험을 목표로 하되, 초기 버전에서는 실제 Google Translate API 호출보다 인터페이스와 설정 구조를 먼저 구현한다.

## 3. 사용자와 사용 시나리오

### 3.1 주요 사용자

- VS Code에서 Markdown 문서를 작성하는 공개 배포 대상 사용자
- AI-DLC 문서, 설계 문서, README, 작업 기록을 자주 작성하는 개발자
- 문서 작성 중 원문과 번역 결과를 함께 확인하고 싶은 사용자

### 3.2 주요 사용 시나리오

1. 사용자가 VS Code에서 Markdown 파일을 연다.
2. 확장은 해당 파일이 Markdown 문서임을 감지한다.
3. 확장은 오른쪽 옆 editor group에 Markdown preview를 자동으로 연다.
4. 사용자는 왼쪽에서 Markdown을 편집하고 오른쪽에서 렌더링 결과를 확인한다.
5. 사용자가 편집기에서 커서나 스크롤 위치를 이동하면 preview도 가능한 범위에서 대응 위치로 이동한다.
6. 사용자는 preview에서 원문과 번역을 함께 확인하는 통역 UI를 사용할 수 있다.
7. 초기 버전에서는 번역 API 호출이 완성되지 않아도 통역 UI, 설정, provider 인터페이스가 준비되어야 한다.

## 4. 기능 요구사항

### FR-001 Markdown 파일 자동 미리보기

- 확장은 Markdown 파일이 열릴 때 오른쪽 옆 editor group에 미리보기를 자동으로 열어야 한다.
- 이미 같은 문서의 미리보기가 열려 있으면 중복 preview를 만들지 않아야 한다.
- Markdown이 아닌 파일에는 자동 미리보기 동작을 적용하지 않아야 한다.

### FR-002 IntelliJ 스타일 옆 미리보기

- Markdown 편집기와 preview는 같은 VS Code 창 안에서 나란히 배치되어야 한다.
- 기본 배치는 편집기가 왼쪽, preview가 오른쪽이어야 한다.
- 사용자가 문서 작성 흐름을 끊지 않고 preview를 확인할 수 있어야 한다.

### FR-003 커서 및 스크롤 동기화

- 확장은 편집기의 커서 또는 스크롤 위치를 기반으로 preview 위치를 동기화해야 한다.
- 초기 프로토타입에서 완전한 pixel-level 동기화가 어렵다면 heading, line anchor, block 단위에 기반한 근사 동기화를 허용한다.
- 동기화 실패 시 문서 작성 자체가 중단되지 않아야 하며, preview는 가능한 최신 렌더링 상태를 유지해야 한다.

### FR-004 확장 Markdown 렌더링

- preview는 기본 Markdown뿐 아니라 Mermaid, 코드 하이라이트, 체크박스 등 문서 작성에 자주 필요한 확장 문법을 지원해야 한다.
- AI-DLC 산출물의 일반적인 Markdown 구조가 깨지지 않고 표시되어야 한다.
- 렌더링 방식은 설계 단계에서 VS Code 내장 Markdown preview 확장 활용과 자체 Webview 렌더링 중 구현 가능성과 제약을 비교해 결정한다.

### FR-005 Preview 내 원문/번역 표시

- 확장은 Markdown preview 안에서 원문과 번역을 함께 확인할 수 있는 통역 UI를 제공해야 한다.
- 초기 버전에서는 실제 Google Translate API 호출 없이도 UI와 설정 흐름, provider 인터페이스가 동작해야 한다.
- 번역 대상 언어, 원문 언어, 번역 표시 방식은 향후 설정으로 확장 가능해야 한다.

### FR-006 번역 Provider 인터페이스

- 번역 기능은 Google Translate 연동을 우선 고려하되, 구현은 provider 구조로 분리되어야 한다.
- 초기 프로토타입에서는 mock 또는 placeholder provider를 사용할 수 있다.
- 실제 Google Cloud Translation API 연동은 후속 구현에서 API 키 설정과 오류 처리를 포함해 추가할 수 있어야 한다.

### FR-007 VS Code 명령 및 설정

- 확장은 preview 열기, preview 새로고침, 번역 표시 토글 등 필요한 명령을 VS Code command로 제공해야 한다.
- 자동 미리보기 활성화 여부, 번역 기능 활성화 여부, 기본 대상 언어 같은 설정을 정의해야 한다.
- 설정 값이 잘못되었을 때 사용자에게 이해 가능한 메시지를 제공해야 한다.

### FR-008 로컬 프로토타입 실행

- 초기 성공 기준은 로컬에서 실행 가능한 최소 기능 프로토타입이다.
- 사용자는 VS Code Extension Development Host에서 확장을 실행하고 Markdown 자동 preview 흐름을 확인할 수 있어야 한다.
- 프로토타입은 완전한 배포 품질보다 핵심 작성 경험 검증을 우선한다.

## 5. 비기능 요구사항

### NFR-001 사용성

- 가장 중요한 품질 속성은 사용성 및 편집 경험이다.
- Markdown 파일을 여는 순간 사용자가 기대하는 오른쪽 preview가 자연스럽게 열려야 한다.
- 자동 동작이 방해가 되지 않도록 후속 단계에서 설정 기반 비활성화 가능성을 고려해야 한다.

### NFR-002 성능

- preview 렌더링과 동기화는 문서 작성 흐름을 방해하지 않을 정도로 빠르게 동작해야 한다.
- 큰 Markdown 문서에서도 불필요한 중복 preview 생성이나 과도한 렌더링을 피해야 한다.
- 저장 전 실시간 반영과 커서/스크롤 동기화는 이벤트 처리 빈도 제어가 필요할 수 있다.

### NFR-003 안정성

- Markdown 렌더링, Mermaid 처리, 번역 provider 호출이 실패해도 VS Code 확장 전체가 중단되지 않아야 한다.
- 실패 시 preview 영역 또는 알림을 통해 문제를 이해 가능한 방식으로 표시해야 한다.
- API 키가 없거나 번역 provider가 준비되지 않은 상태도 정상적인 프로토타입 상태로 처리해야 한다.

### NFR-004 유지보수성

- preview 관리, Markdown 렌더링, 동기화, 번역 provider, 설정 관리는 분리된 모듈로 설계해야 한다.
- Google Translate 실제 연동은 provider 구현체 교체 또는 추가로 확장 가능해야 한다.
- TypeScript 기반 VS Code 확장 구조를 우선 고려한다.

### NFR-005 테스트 가능성

- 로컬 프로토타입이라도 핵심 순수 함수와 provider 인터페이스는 테스트 가능하게 작성해야 한다.
- Property-Based Testing은 부분 적용한다.
- 직렬화, 설정 변환, 위치 매핑 같은 순수 함수 또는 round-trip 성격의 로직에는 PBT 적용을 고려한다.

## 6. 확장 규칙 결정

| 확장 | 결정 | 근거 |
|---|---|---|
| Security Baseline | 비활성화 | 초기 버전은 로컬 실행 가능한 프로토타입이며 blocking security extension은 적용하지 않는다. 단, API 키를 다루는 후속 구현에서는 보안 요구사항 재검토가 필요하다. |
| Property-Based Testing | 부분 활성화 | UI 중심 확장이지만 설정 변환, provider 데이터 구조, 위치 매핑 등 순수 함수와 round-trip 가능한 로직에는 PBT를 적용할 수 있다. |

## 7. 범위 제외 및 후속 고려사항

- 초기 버전에서는 VS Code Marketplace 배포를 필수 목표로 하지 않는다.
- 초기 버전에서는 실제 Google Cloud Translation API 호출을 완성하지 않아도 된다.
- 문서 전체를 번역해 새 Markdown 파일로 생성하는 기능은 초기 범위에 포함하지 않는다.
- 공개 배포를 목표로 전환할 때는 API 키 관리, 개인정보 처리, 네트워크 오류 처리, Marketplace 패키징 요구사항을 별도 요구사항으로 보강한다.

## 8. 요구사항 추적

| ID | 요구사항 | 출처 |
|---|---|---|
| FR-001 | Markdown 파일 자동 미리보기 | Question 1: A |
| FR-002 | IntelliJ 스타일 옆 미리보기 | 사용자 요약, Question 1: A |
| FR-003 | 커서 및 스크롤 동기화 | Question 2: C |
| FR-004 | 확장 Markdown 렌더링 | Question 3: C |
| FR-005 | Preview 내 원문/번역 표시 | Question 4: C |
| FR-006 | 번역 Provider 인터페이스 | Question 5: C |
| FR-007 | VS Code 명령 및 설정 | 기능 완성도 분석 |
| FR-008 | 로컬 프로토타입 실행 | Question 6: A |
| NFR-001 | 사용성 | Question 8: A |
| NFR-002 | 성능 | 커서/스크롤 동기화 요구 분석 |
| NFR-003 | 안정성 | 번역 provider와 렌더링 실패 시나리오 분석 |
| NFR-004 | 유지보수성 | 신규 VS Code 확장 구조 분석 |
| NFR-005 | 테스트 가능성 | Question 10: B |

## 9. 요구사항 분석 결론

이 프로젝트는 VS Code Markdown 작성 경험을 개선하는 신규 확장 프로젝트다. 핵심 가치는 Markdown 파일을 열면 오른쪽 옆에 preview가 자동으로 열리고, 커서/스크롤 위치와 렌더링 결과가 작성 흐름에 맞게 동기화되는 것이다. 번역 기능은 preview 안에서 원문과 번역을 함께 확인하는 방향으로 정의하되, 초기 프로토타입에서는 실제 Google Translate 호출보다 UI와 provider 구조를 우선한다.
