# 실행 계획

## 1. 상세 분석 요약

### 1.1 변경 범위

- **프로젝트 유형**: 그린필드
- **변경 유형**: 신규 VS Code 확장 개발
- **주요 변경**: Markdown 자동 preview, 옆 배치, 커서/스크롤 동기화, 확장 Markdown 렌더링, preview 내 번역 UI, mock provider, 설정 및 명령
- **관련 컴포넌트**:
  - VS Code 확장 진입점
  - Markdown 문서 감지 및 preview 관리 컴포넌트
  - Markdown 렌더링 또는 VS Code preview 연동 컴포넌트
  - 커서/스크롤 위치 매핑 컴포넌트
  - 번역 UI 및 mock provider 컴포넌트
  - 설정 및 명령 등록 컴포넌트
  - 테스트 컴포넌트

### 1.2 변경 영향 평가

- **사용자-facing 변경**: 예. Markdown 파일 열기, preview 확인, 동기화, 번역 UI가 사용자가 직접 체감하는 기능이다.
- **구조적 변경**: 예. 비어 있는 워크스페이스에 VS Code 확장 프로젝트 구조를 새로 만든다.
- **데이터 모델 변경**: 부분적. 영속 데이터베이스는 없지만 설정 모델, 번역 provider 입출력 모델, 위치 매핑 데이터 구조가 필요하다.
- **API 변경**: 예. 외부 공개 API는 아니지만 VS Code command, extension contribution, 내부 provider 인터페이스가 필요하다.
- **NFR 영향**: 예. 사용성, 렌더링 성능, 안정성, 유지보수성, 테스트 가능성이 구현 방향에 영향을 준다.

### 1.3 위험 평가

- **위험 수준**: 중간
- **롤백 복잡도**: 쉬움. 그린필드 로컬 프로토타입이며 기존 애플리케이션 코드가 없다.
- **테스트 복잡도**: 보통. VS Code extension host 동작 확인과 순수 함수 테스트를 함께 고려해야 한다.
- **주요 위험**:
  - VS Code 내장 Markdown preview와 자체 Webview 중 어떤 방식을 선택하느냐에 따라 구현 난이도가 달라진다.
  - 커서/스크롤 동기화는 정확도와 구현 비용 사이의 균형이 필요하다.
  - Mermaid 등 확장 Markdown 렌더링은 보안과 Webview 제약을 고려해야 한다.
  - 번역 기능은 초기 범위를 mock provider로 제한하지 않으면 API 키, 네트워크, 개인정보 문제가 커진다.

## 2. 단계 결정

### 2.1 인셉션 단계

| 단계 | 결정 | 근거 |
|---|---|---|
| 워크스페이스 감지 | 완료 | 그린필드 워크스페이스로 감지했다. |
| 리버스 엔지니어링 | 건너뜀 | 기존 애플리케이션 코드가 없다. |
| 요구사항 분석 | 완료 | `requirements.md`를 생성했고 승인되었다. |
| 사용자 스토리 | 완료 | 사용자-facing 기능이므로 스토리와 페르소나를 생성했고 승인 진행 중이다. |
| Workflow Planning | 진행 중 | 현재 실행 계획을 작성한다. |
| Application Design | 실행 | 신규 컴포넌트, 내부 인터페이스, provider 구조, VS Code extension 구성이 필요하다. |
| Units Generation | 실행 | 자동 preview, 동기화, 렌더링, 번역 UI, 설정/명령, 테스트를 작업 단위로 나눌 필요가 있다. |

### 2.2 구축 단계

| 단계 | 결정 | 근거 |
|---|---|---|
| Functional Design | 실행 | 각 작업 단위의 사용자 흐름, 이벤트 처리, provider 동작을 상세화해야 한다. |
| NFR Requirements | 실행 | 사용성, 렌더링 지연, 안정성, 테스트 가능성 요구가 구현에 영향을 준다. |
| NFR Design | 실행 | 성능을 위한 이벤트 처리 빈도 제어, 오류 처리, 테스트 전략, PBT 적용 후보를 설계해야 한다. |
| Infrastructure Design | 건너뜀 | 초기 범위는 로컬 VS Code 확장 프로토타입이며 클라우드 또는 배포 인프라가 없다. |
| Code Generation | 실행 | 실제 VS Code 확장 프로젝트 파일과 코드를 생성해야 한다. |
| Build and Test | 실행 | TypeScript 빌드, 테스트, Extension Development Host 실행 검증이 필요하다. |

### 2.3 운영 단계

| 단계 | 결정 | 근거 |
|---|---|---|
| Operations | 보류 | AI-DLC 운영 단계는 향후 확장 자리이며, 초기 로컬 프로토타입 범위에는 포함하지 않는다. |

## 3. Workflow Visualization

### Mermaid Diagram

```mermaid
flowchart TD
    Start(["User Request"])

    subgraph INCEPTION["INCEPTION PHASE"]
        WD["Workspace Detection<br/><b>COMPLETED</b>"]
        RE["Reverse Engineering<br/><b>SKIP</b>"]
        RA["Requirements Analysis<br/><b>COMPLETED</b>"]
        US["User Stories<br/><b>COMPLETED</b>"]
        WP["Workflow Planning<br/><b>IN PROGRESS</b>"]
        AD["Application Design<br/><b>EXECUTE</b>"]
        UG["Units Generation<br/><b>EXECUTE</b>"]
    end

    subgraph CONSTRUCTION["CONSTRUCTION PHASE"]
        FD["Functional Design<br/><b>EXECUTE</b>"]
        NFRA["NFR Requirements<br/><b>EXECUTE</b>"]
        NFRD["NFR Design<br/><b>EXECUTE</b>"]
        ID["Infrastructure Design<br/><b>SKIP</b>"]
        CG["Code Generation<br/><b>EXECUTE</b>"]
        BT["Build and Test<br/><b>EXECUTE</b>"]
    end

    subgraph OPERATIONS["OPERATIONS PHASE"]
        OPS["Operations<br/><b>PLACEHOLDER</b>"]
    end

    Start --> WD
    WD --> RE
    RE --> RA
    RA --> US
    US --> WP
    WP --> AD
    AD --> UG
    UG --> FD
    FD --> NFRA
    NFRA --> NFRD
    NFRD --> ID
    ID --> CG
    CG --> BT
    BT --> End(["Complete"])

    style WD fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style US fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style WP fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style AD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style UG fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style FD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style NFRA fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style NFRD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style CG fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style BT fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style RE fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style OPS fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style INCEPTION fill:#BBDEFB,stroke:#1565C0,stroke-width:3px,color:#000
    style CONSTRUCTION fill:#C8E6C9,stroke:#2E7D32,stroke-width:3px,color:#000
    style OPERATIONS fill:#FFF59D,stroke:#F57F17,stroke-width:3px,color:#000
    linkStyle default stroke:#333,stroke-width:2px
```

### Text Alternative

```text
INCEPTION
- Workspace Detection: COMPLETED
- Reverse Engineering: SKIP
- Requirements Analysis: COMPLETED
- User Stories: COMPLETED
- Workflow Planning: IN PROGRESS
- Application Design: EXECUTE
- Units Generation: EXECUTE

CONSTRUCTION
- Functional Design: EXECUTE
- NFR Requirements: EXECUTE
- NFR Design: EXECUTE
- Infrastructure Design: SKIP
- Code Generation: EXECUTE
- Build and Test: EXECUTE

OPERATIONS
- Operations: PLACEHOLDER
```

## 4. 실행할 단계

### 4.1 인셉션 단계

- [x] 워크스페이스 감지 - 완료
- [x] 리버스 엔지니어링 - 건너뜀
  - **근거**: 기존 코드가 없는 그린필드 프로젝트다.
- [x] 요구사항 분석 - 완료
- [x] 사용자 스토리 - 완료
- [x] Workflow Planning - 진행 중
- [ ] Application Design - 실행
  - **근거**: VS Code extension entrypoint, preview manager, renderer, sync mapper, translation UI/provider, settings/commands 같은 신규 컴포넌트 정의가 필요하다.
- [ ] Units Generation - 실행
  - **근거**: 여러 기능 영역을 독립 구현 가능한 작업 단위로 나눠야 한다.

### 4.2 구축 단계

- [ ] Functional Design - 실행
  - **근거**: 각 작업 단위의 이벤트 흐름, 명령, 상태, 실패 처리를 상세화해야 한다.
- [ ] NFR Requirements - 실행
  - **근거**: 사용성, 렌더링 성능, 안정성, 테스트 가능성 요구가 명시되어 있다.
- [ ] NFR Design - 실행
  - **근거**: 이벤트 debounce/throttle, 오류 격리, mock provider, PBT 후보 설계가 필요하다.
- [ ] Infrastructure Design - 건너뜀
  - **근거**: 초기 로컬 확장 프로토타입이며 클라우드 인프라나 배포 인프라가 없다.
- [ ] Code Generation - 실행
  - **근거**: VS Code 확장 프로젝트를 실제로 생성하고 구현해야 한다.
- [ ] Build and Test - 실행
  - **근거**: TypeScript 빌드, 테스트, Extension Development Host 기반 검증이 필요하다.

### 4.3 운영 단계

- [ ] Operations - 보류
  - **근거**: 향후 배포 및 모니터링 확장 시 재검토한다.

## 5. 예상 작업 단위

| 작업 단위 | 관련 스토리 | 설명 |
|---|---|---|
| UOW-001 VS Code 확장 스캐폴드 | US-001 | TypeScript 기반 VS Code extension 기본 구조를 만든다. |
| UOW-002 Markdown 자동 preview | US-001, US-002 | Markdown 파일 열림 감지와 오른쪽 preview 자동 표시를 구현한다. |
| UOW-003 preview 동기화 | US-003 | 커서/스크롤 기반 근사 위치 동기화를 구현한다. |
| UOW-004 확장 Markdown 렌더링 | US-004 | Mermaid, 코드 블록, 체크박스 표시 방식을 결정하고 구현한다. |
| UOW-005 번역 UI와 mock provider | US-005, US-006 | preview 안 원문/번역 표시 UI와 mock provider를 구현한다. |
| UOW-006 설정과 명령 | US-006, US-007 | 자동 preview, 번역 토글, 기본 설정과 VS Code command를 구현한다. |
| UOW-007 테스트와 PBT 후보 | US-003, US-005, US-007, US-008 | 순수 함수 테스트와 `fast-check` 적용 후보를 구현 또는 준비한다. |

## 6. 예상 일정

- **총 주요 단계 수**: 8개
- **실행 단계**: Workflow Planning, Application Design, Units Generation, Functional Design, NFR Requirements, NFR Design, Code Generation, Build and Test
- **건너뛸 단계**: Reverse Engineering, Infrastructure Design
- **예상 난이도**: 보통
- **예상 기간**: 로컬 프로토타입 기준 1일에서 2일 수준의 집중 작업

## 7. 성공 기준

- Markdown 파일을 열면 오른쪽에 preview가 자동 표시된다.
- 같은 문서의 preview가 중복 생성되지 않는다.
- 커서 또는 스크롤 위치에 따라 preview가 근사 위치로 이동한다.
- 확장 Markdown 문법이 프로토타입 수준에서 확인 가능하다.
- preview 안 번역 UI와 mock provider 흐름이 동작한다.
- 자동 preview와 번역 UI 관련 설정 및 명령이 정의된다.
- TypeScript 빌드와 핵심 테스트가 통과한다.

## 8. 품질 게이트

- 요구사항과 사용자 스토리 추적이 유지되어야 한다.
- Application Design에서 신규 컴포넌트 책임과 의존성이 명확해야 한다.
- Units Generation에서 작업 단위가 독립 구현 가능해야 한다.
- NFR Design에서 렌더링 실패, provider 실패, 설정 오류 처리 방식을 정의해야 한다.
- PBT 부분 활성화에 따라 위치 매핑, 설정 변환, provider 데이터 구조의 테스트 후보를 유지해야 한다.
- Build and Test 단계에서 빌드와 테스트 결과를 기록해야 한다.
