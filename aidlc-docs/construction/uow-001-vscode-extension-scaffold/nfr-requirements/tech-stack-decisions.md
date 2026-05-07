# UOW-001 기술 스택 결정

## 1. 결정 요약

| 항목 | 결정 | 근거 |
|---|---|---|
| 언어 | TypeScript | VS Code extension 생태계 표준이며 타입 계약을 명확히 표현할 수 있다. |
| 런타임 | Node.js 기반 VS Code Extension Host | VS Code extension 실행 환경과 일치한다. |
| Extension API | VS Code API | command, configuration, output channel, lifecycle 관리를 위해 필요하다. |
| 테스트 도구 | VS Code extension test runner 중심 | UOW-001의 핵심은 activation과 command registration 검증이다. |
| PBT 도구 | UOW-001에서는 미선택 | 사용자가 UOW-001에 PBT 후보를 연결하지 않기로 결정했다. |
| Logging | VS Code Output Channel | 사용자 workflow를 방해하지 않으면서 진단 가능하다. |

## 2. TypeScript

### 결정

UOW-001의 주요 구현 언어는 TypeScript로 둔다.

### 근거

- VS Code extension 개발에서 가장 자연스러운 선택이다.
- `ExtensionConfig`, `PreviewSession`, `PreviewAnchor`, `SyncTarget`, `TranslationRequest`, `TranslationResult` 같은 공통 타입을 명확히 표현할 수 있다.
- 후속 UOW에서 컴포넌트 경계를 interface로 확장하기 좋다.

## 3. VS Code API

### 결정

다음 API 범위를 UOW-001의 핵심 API로 둔다.

- `vscode.commands.registerCommand`
- `vscode.workspace.getConfiguration`
- `vscode.window.createOutputChannel`
- `vscode.ExtensionContext.subscriptions`
- `vscode.window.activeTextEditor`

### 근거

- command activation 중심 설계에 필요하다.
- typed configuration 정규화에 필요하다.
- output channel 기반 logger 구현에 필요하다.
- disposable lifecycle 관리를 위해 subscriptions가 필요하다.

## 4. 테스트 도구

### 결정

초기 테스트 도구는 VS Code extension test runner 중심으로 시작한다.

### 근거

- UOW-001은 command activation, command registration, VS Code API wiring이 핵심이다.
- 순수 함수 중심 테스트보다 extension host 동작 확인이 더 중요하다.
- 설정 정규화에 대한 별도 unit test 또는 PBT는 UOW-007 및 NFR Design에서 재평가한다.

## 5. PBT 도구

### 결정

UOW-001에는 PBT 도구를 직접 연결하지 않는다.

### 근거

- 사용자가 UOW-001 범위에서는 PBT 후보를 연결하지 않기로 결정했다.
- PBT 부분 활성화는 유지되며, 위치 매핑과 설정 변환은 후속 UOW-007에서 다시 검토한다.
- 현재 단계에서 `fast-check`를 의존성으로 확정하지 않는다.

## 6. Logging

### 결정

VS Code output channel 기반 `ExtensionLogger`를 사용한다.

### 출력 수준

- activation 완료
- command 실행
- active editor 없음 같은 복구 가능한 상태
- command handler 내부 오류

### 제외

- 사용자 문서 본문 전체
- 과도한 debug trace
- 민감하거나 긴 문서 내용

## 7. 패키지 구성 후보

UOW-001 Code Generation에서 생성할 후보 파일은 다음과 같다.

```text
package.json
tsconfig.json
src/extension/activate.ts
src/extension/commands.ts
src/config/configuration.ts
src/logging/ExtensionLogger.ts
src/types.ts
```

## 8. 후속 단계 전달사항

- NFR Design에서는 activation 경량화와 command 오류 격리 패턴을 구체화한다.
- Code Generation에서는 VS Code extension test runner 설정을 실제 프로젝트 구조에 반영한다.
- UOW-007에서는 설정 정규화 테스트와 PBT 적용 여부를 다시 판단한다.
