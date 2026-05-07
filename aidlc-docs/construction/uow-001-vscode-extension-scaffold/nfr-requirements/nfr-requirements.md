# UOW-001 NFR 요구사항

## 1. 단위 개요

`UOW-001 VS Code 확장 스캐폴드`는 VS Code 확장의 최소 실행 기반을 만든다. 이 단위의 비기능 요구사항은 실제 preview 렌더링 성능보다 activation 안정성, command handler 오류 격리, typed configuration 정규화, output channel logging, 후속 테스트 가능성에 집중한다.

## 2. NFR 결정 요약

| 영역 | 결정 |
|---|---|
| Activation 성능 | 구조 명확성을 우선하되 불필요한 heavy initialization은 피한다. |
| Command 오류 처리 | 모든 command handler를 try/catch로 감싸고 output channel에 오류를 기록한다. |
| 설정 정규화 | 잘못된 설정 값은 기본값으로 보정하고 확장 활성화를 계속한다. |
| 테스트 도구 | 초기 테스트는 VS Code extension test runner 중심으로 시작한다. |
| PBT 후보 | UOW-001에는 PBT 후보를 직접 연결하지 않는다. |
| Logging 출력 수준 | activation, command 실행, 복구 가능한 오류만 output channel에 기록한다. |

## 3. 성능 요구사항

### NFR-PERF-001 Activation Lightweight

- command activation 시 확장 활성화가 사용자의 command 흐름을 불필요하게 지연시키지 않아야 한다.
- UOW-001에서는 구조 명확성을 우선하되, activation 단계에서 후속 UOW의 모든 heavy component를 미리 생성하지 않는다.
- activation 시 수행하는 작업은 logger 생성, 설정 정규화, command 등록 수준으로 제한한다.

### NFR-PERF-002 Command Handler Minimal Work

- `vscode-md-view.openPreview` handler는 현재 active editor 확인과 후속 preview 연결 준비 수준의 최소 작업만 수행한다.
- 실제 Webview 생성, Markdown 렌더링, sync 계산은 후속 UOW에서 담당한다.

## 4. 신뢰성 및 안정성 요구사항

### NFR-REL-001 Command Error Isolation

- 모든 command handler는 try/catch로 감싼다.
- command handler 내부 예외는 output channel에 기록하고 확장 전체를 중단하지 않는다.
- active editor 없음 같은 예상 가능한 상태는 오류가 아니라 복구 가능한 상태로 처리한다.

### NFR-REL-002 Configuration Fallback

- 설정 값이 누락되거나 타입이 맞지 않으면 기본값으로 보정한다.
- 설정 정규화 실패는 확장 활성화 실패로 이어지지 않아야 한다.
- 기본값은 다음과 같다.
  - `autoOpenPreview`: `true`
  - `translation.enabledByDefault`: `false`
  - `translation.defaultTargetLanguage`: `ko`

### NFR-REL-003 Disposable Lifecycle

- command와 output channel disposable은 VS Code extension context subscriptions에 등록한다.
- command 재실행이 disposable 중복 등록으로 이어지지 않도록 activation lifecycle을 따른다.

## 5. 보안 및 개인정보 요구사항

### NFR-SEC-001 No External Network

- UOW-001은 외부 네트워크 호출을 수행하지 않는다.
- Google Translate 또는 기타 provider 호출은 UOW-001 범위에 포함하지 않는다.

### NFR-SEC-002 No Sensitive Data Logging

- output channel에는 민감한 사용자 문서 본문을 기록하지 않는다.
- command 실행과 오류 상태는 문서 URI 또는 요약 정보 중심으로 기록한다.
- 상세 문서 내용 logging은 금지한다.

## 6. 유지보수성 요구사항

### NFR-MAINT-001 Clear Module Boundary

- activation, command, configuration, logging, common types는 파일 경계를 나누어 후속 UOW가 확장하기 쉽게 한다.
- 권장 모듈:
  - `src/extension/activate.ts`
  - `src/extension/commands.ts`
  - `src/config/configuration.ts`
  - `src/logging/ExtensionLogger.ts`
  - `src/types.ts`

### NFR-MAINT-002 Typed Contracts

- 후속 UOW와 공유하는 값은 TypeScript type 또는 interface로 표현한다.
- UOW-001에서 정의한 타입은 후속 단계에서 확장 가능해야 하며, 기존 필드 의미를 임의로 바꾸지 않는다.

## 7. 테스트 가능성 요구사항

### NFR-TEST-001 Extension Test Runner

- 초기 테스트는 VS Code extension test runner 중심으로 시작한다.
- command activation과 command registration을 확인할 수 있는 기반을 둔다.

### NFR-TEST-002 Configuration Test Candidate

- 설정 정규화는 순수 함수로 분리할 수 있게 설계한다.
- UOW-001에서는 PBT 후보를 직접 연결하지 않지만, UOW-007 또는 NFR Design에서 설정 기본값 보정 테스트를 다시 검토한다.

## 8. PBT 부분 활성화 준수

- 프로젝트의 PBT 설정은 부분 활성화다.
- UOW-001에서는 사용자가 PBT 후보를 직접 연결하지 않기로 결정했다.
- 따라서 현재 단계에서 blocking PBT finding은 없다.
- 위치 매핑과 설정 변환의 PBT 검토는 UOW-007 및 후속 NFR Design에서 재검토한다.

## 9. 범위 제외

- Webview 렌더링 성능은 UOW-003에서 다룬다.
- preview scroll sync 성능은 UOW-004에서 다룬다.
- 번역 provider 네트워크 오류와 API 키 보안은 UOW-005 또는 후속 Google provider 작업에서 다룬다.
- Marketplace 배포 운영 요구사항은 초기 로컬 프로토타입 범위에서 제외한다.
