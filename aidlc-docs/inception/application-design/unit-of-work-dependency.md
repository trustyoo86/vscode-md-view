# 작업 단위 의존성

## 1. 의존성 요약

작업 단위는 사용자 가치 검증 순서에 따라 순차 진행을 기본으로 한다. 일부 세부 구현은 병렬화 가능하지만, AI-DLC 구축 단계에서는 아래 의존 순서를 기준으로 설계와 코드 생성을 진행한다.

```text
UOW-001 VS Code 확장 스캐폴드
  -> UOW-002 Markdown 자동 preview 관리
  -> UOW-003 Webview Markdown 렌더링
  -> UOW-004 preview 위치 동기화
  -> UOW-005 번역 UI와 mock provider
  -> UOW-006 설정과 명령
  -> UOW-007 테스트와 PBT 후보
```

## 2. 의존성 매트릭스

| 작업 단위 | 선행 작업 | 후속 작업 | 의존 이유 |
|---|---|---|---|
| UOW-001 VS Code 확장 스캐폴드 | 없음 | UOW-002, UOW-006, UOW-007 | 프로젝트 구조와 확장 activation 기반이 필요하다. |
| UOW-002 Markdown 자동 preview 관리 | UOW-001 | UOW-003, UOW-004 | Webview panel lifecycle과 preview session 기반이 필요하다. |
| UOW-003 Webview Markdown 렌더링 | UOW-002 | UOW-004, UOW-005 | Webview HTML과 anchor 생성 기반이 필요하다. |
| UOW-004 preview 위치 동기화 | UOW-003 | UOW-007 | anchor와 Webview message 기반이 필요하다. |
| UOW-005 번역 UI와 mock provider | UOW-003 | UOW-006 | preview UI와 message router 기반이 필요하다. |
| UOW-006 설정과 명령 | UOW-001, UOW-002, UOW-005 | UOW-007 | 실제 command와 configuration contribution을 연결한다. |
| UOW-007 테스트와 PBT 후보 | UOW-004, UOW-006 | 없음 | 위치 매핑과 설정 변환 대상 코드가 필요하다. |

## 3. 병렬화 가능성

| 병렬 가능 영역 | 조건 |
|---|---|
| UOW-003 렌더링 세부와 UOW-004 SyncMapper 순수 계산 | anchor type 초안이 먼저 합의되어야 한다. |
| UOW-005 MockTranslationProvider와 Webview UI | translation message contract가 먼저 합의되어야 한다. |
| UOW-006 설정 정의와 command wiring | `package.json` contribution 구조가 먼저 만들어져야 한다. |

## 4. 주요 coordination points

- **공통 타입**: `src/types.ts`의 `PreviewSession`, `PreviewAnchor`, `SyncTarget`, `TranslationRequest`, `TranslationResult`는 여러 작업 단위가 공유한다.
- **Webview message contract**: preview render, scroll, translation 메시지 타입은 UOW-002, UOW-003, UOW-004, UOW-005가 공유한다.
- **설정 키**: `vscodeMdView.autoOpenPreview`, `vscodeMdView.translation.enabledByDefault`, `vscodeMdView.translation.defaultTargetLanguage`는 UOW-006에서 확정하고 다른 단위가 사용한다.
- **테스트 후보**: UOW-007은 UOW-004와 UOW-006의 순수 함수 경계를 기준으로 한다.

## 5. 위험과 완화

| 위험 | 영향 | 완화 |
|---|---|---|
| Webview 렌더링 구조가 늦게 확정됨 | sync와 번역 UI 구현 지연 | UOW-003에서 HTML shell과 message contract를 먼저 확정한다. |
| 명령/설정 wiring이 ExtensionEntrypoint에 집중됨 | 파일 비대화 가능성 | Code Generation에서 함수 분리와 `commands.ts` 보조 파일을 둔다. |
| PBT 범위가 불명확함 | 테스트 과투자 또는 누락 | UOW-007에서는 위치 매핑과 설정 변환만 다루고 NFR Design에서 재평가한다. |

## 6. 구축 단계 전달사항

- Functional Design은 UOW-001부터 UOW-007 순서로 세부 흐름을 작성한다.
- NFR Requirements/NFR Design은 UOW-003, UOW-004, UOW-005, UOW-007의 성능/안정성/테스트 요구를 중점 검토한다.
- Code Generation은 위 의존 순서를 기준으로 구현한다.
