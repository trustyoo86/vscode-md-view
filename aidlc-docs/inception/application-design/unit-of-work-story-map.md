# 작업 단위와 사용자 스토리 매핑

## 1. 매핑 원칙

- 모든 사용자 스토리는 최소 하나의 작업 단위에 연결한다.
- Must 스토리는 초기 구현 순서 앞쪽에 배치한다.
- Should/Could 스토리는 핵심 preview 흐름 이후에 배치하되, 후속 구현에서 누락되지 않도록 추적한다.

## 2. 스토리별 작업 단위 매핑

| 사용자 스토리 | 우선순위 | 주요 작업 단위 | 보조 작업 단위 | 매핑 근거 |
|---|---|---|---|---|
| US-001 Markdown 파일을 열면 오른쪽 preview가 자동으로 열린다 | Must | UOW-002 | UOW-001, UOW-006 | extension activation과 preview manager가 필요하다. |
| US-002 preview가 중복 생성되지 않고 현재 문서와 연결된다 | Must | UOW-002 | UOW-001 | preview session 관리가 핵심이다. |
| US-003 편집 위치에 따라 preview 위치가 따라온다 | Must | UOW-004 | UOW-003, UOW-007 | anchor 생성과 SyncMapper가 필요하다. |
| US-004 확장 Markdown 문법을 preview에서 확인한다 | Must | UOW-003 | UOW-002 | Webview 렌더링과 MarkdownRenderer가 핵심이다. |
| US-005 preview 안에서 원문과 mock 번역을 함께 본다 | Should | UOW-005 | UOW-003 | preview UI와 mock provider가 필요하다. |
| US-006 번역 UI를 켜고 끈다 | Should | UOW-005 | UOW-006 | 번역 controller와 command wiring이 필요하다. |
| US-007 자동 preview 동작을 설정으로 제어한다 | Should | UOW-006 | UOW-002, UOW-007 | configuration과 preview manager 적용이 필요하다. |
| US-008 위치 매핑과 설정 변환 로직을 속성 기반으로 검증한다 | Could | UOW-007 | UOW-004, UOW-006 | SyncMapper와 configuration helper가 테스트 대상이다. |

## 3. 작업 단위별 스토리 커버리지

| 작업 단위 | 연결 스토리 | 커버리지 |
|---|---|---|
| UOW-001 VS Code 확장 스캐폴드 | US-001, US-002 | 확장 실행 기반 |
| UOW-002 Markdown 자동 preview 관리 | US-001, US-002, US-007 | 자동 preview와 session 관리 |
| UOW-003 Webview Markdown 렌더링 | US-003, US-004, US-005 | preview 표시, anchor, 번역 UI 기반 |
| UOW-004 preview 위치 동기화 | US-003, US-008 | 위치 매핑과 scroll message |
| UOW-005 번역 UI와 mock provider | US-005, US-006 | mock 번역 UI 흐름 |
| UOW-006 설정과 명령 | US-006, US-007, US-008 | command와 configuration |
| UOW-007 테스트와 PBT 후보 | US-003, US-007, US-008 | 위치 매핑과 설정 변환 검증 |

## 4. 요구사항 추적 보강

| 요구사항 ID | 작업 단위 |
|---|---|
| FR-001 | UOW-001, UOW-002 |
| FR-002 | UOW-002 |
| FR-003 | UOW-003, UOW-004 |
| FR-004 | UOW-003 |
| FR-005 | UOW-005 |
| FR-006 | UOW-005 |
| FR-007 | UOW-006 |
| FR-008 | UOW-001, UOW-002, UOW-003, UOW-004, UOW-005 |
| NFR-001 | UOW-002, UOW-006 |
| NFR-002 | UOW-003, UOW-004 |
| NFR-003 | UOW-002, UOW-005, UOW-006 |
| NFR-004 | 모든 작업 단위 |
| NFR-005 | UOW-004, UOW-006, UOW-007 |

## 5. 누락 검증

| 검증 항목 | 결과 |
|---|---|
| 모든 사용자 스토리 매핑 | 완료 |
| 모든 Must 스토리 초기 작업 단위 포함 | 완료 |
| 번역 Should 스토리 별도 작업 단위 포함 | 완료 |
| PBT 후보 Could 스토리 추적 | 완료 |
