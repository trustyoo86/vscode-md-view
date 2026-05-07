# 작업 단위 정의

## 1. 분해 기준

- **분해 방식**: 사용자 가치 검증 순서
- **프로젝트 형태**: 단일 VS Code extension 패키지
- **번역 기능 범위**: 별도 작업 단위로 두되 mock provider와 preview UI까지만 포함
- **의존 순서**: 스캐폴드 → 자동 preview → Webview 렌더링 → 동기화 → 번역 UI → 설정/명령 → 테스트
- **테스트/PBT 범위**: 위치 매핑과 설정 변환 중심

## 2. 그린필드 코드 구성 전략

애플리케이션 코드는 워크스페이스 루트에 생성한다. `aidlc-docs/`에는 AI-DLC 문서만 둔다.

권장 코드 구조:

```text
.
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── src
│   ├── extension
│   │   ├── activate.ts
│   │   └── commands.ts
│   ├── preview
│   │   ├── PreviewManager.ts
│   │   └── WebviewMessageRouter.ts
│   ├── rendering
│   │   ├── MarkdownRenderer.ts
│   │   └── webviewTemplate.ts
│   ├── sync
│   │   └── SyncMapper.ts
│   ├── translation
│   │   ├── TranslationPanelController.ts
│   │   └── MockTranslationProvider.ts
│   ├── config
│   │   └── configuration.ts
│   ├── logging
│   │   └── ExtensionLogger.ts
│   └── types.ts
└── test
    ├── sync
    └── config
```

## 3. 작업 단위 목록

### UOW-001 VS Code 확장 스캐폴드

- **목적**: TypeScript 기반 VS Code extension 프로젝트의 최소 실행 기반을 만든다.
- **주요 사용자 가치**: 사용자가 로컬 Extension Development Host에서 확장을 실행할 수 있다.
- **포함 컴포넌트**:
  - ExtensionEntrypoint
  - ExtensionLogger 초기 형태
- **주요 산출물 후보**:
  - `package.json`
  - `tsconfig.json`
  - `src/extension/activate.ts`
  - `src/types.ts`
- **완료 기준**:
  - 확장이 로컬에서 activate될 수 있다.
  - 최소 command가 등록된다.
  - 문서와 코드 위치 규칙이 지켜진다.

### UOW-002 Markdown 자동 preview 관리

- **목적**: Markdown 파일을 열면 오른쪽 Webview preview를 자동으로 열고 중복 생성을 방지한다.
- **관련 스토리**: US-001, US-002
- **포함 컴포넌트**:
  - PreviewManager
  - ExtensionEntrypoint event wiring
  - WebviewMessageRouter 초기 형태
- **주요 산출물 후보**:
  - `src/preview/PreviewManager.ts`
  - `src/preview/WebviewMessageRouter.ts`
- **완료 기준**:
  - Markdown 문서만 preview 대상이 된다.
  - 같은 문서 preview가 중복 생성되지 않는다.
  - 오른쪽 editor group에 preview가 열린다.

### UOW-003 Webview Markdown 렌더링

- **목적**: 자체 Webview에서 Markdown 문서를 HTML로 표시한다.
- **관련 스토리**: US-004
- **포함 컴포넌트**:
  - MarkdownRenderer
  - Webview HTML template
- **주요 산출물 후보**:
  - `src/rendering/MarkdownRenderer.ts`
  - `src/rendering/webviewTemplate.ts`
- **완료 기준**:
  - Markdown 본문이 Webview에 표시된다.
  - 코드 블록, 체크박스, 표가 읽을 수 있는 형태로 렌더링된다.
  - Mermaid는 hook 또는 placeholder로 표현된다.

### UOW-004 preview 위치 동기화

- **목적**: editor 위치를 preview anchor로 매핑하고 Webview scroll을 적용한다.
- **관련 스토리**: US-003
- **포함 컴포넌트**:
  - SyncMapper
  - MarkdownRenderer anchor 생성
  - PreviewManager sync 적용
- **주요 산출물 후보**:
  - `src/sync/SyncMapper.ts`
  - anchor 관련 type 정의
- **완료 기준**:
  - line, heading, block 기반 anchor 후보가 생성된다.
  - editor line에서 가장 가까운 preview anchor를 계산한다.
  - 동기화 실패 시 preview 렌더링은 유지된다.

### UOW-005 번역 UI와 mock provider

- **목적**: preview 안 원문/번역 표시 UI와 mock provider 흐름을 구현한다.
- **관련 스토리**: US-005, US-006
- **포함 컴포넌트**:
  - TranslationPanelController
  - TranslationProvider
  - MockTranslationProvider
  - WebviewMessageRouter translation message
- **주요 산출물 후보**:
  - `src/translation/TranslationPanelController.ts`
  - `src/translation/MockTranslationProvider.ts`
- **완료 기준**:
  - preview 안에 번역 UI 영역이 표시될 수 있다.
  - mock provider가 번역 결과를 반환한다.
  - 실제 Google Cloud Translation API 호출은 포함하지 않는다.

### UOW-006 설정과 명령

- **목적**: 자동 preview, preview 새로고침, 번역 토글, 기본 설정을 VS Code에 연결한다.
- **관련 스토리**: US-006, US-007
- **포함 컴포넌트**:
  - ExtensionEntrypoint command wiring
  - configuration helper
  - PreviewManager와 TranslationPanelController 연결
- **주요 산출물 후보**:
  - `src/extension/commands.ts`
  - `src/config/configuration.ts`
  - `package.json` contribution 설정
- **완료 기준**:
  - preview 열기, 새로고침, 번역 토글 명령이 정의된다.
  - 자동 preview와 번역 기본 표시 설정이 정의된다.
  - 설정 값은 typed config로 정규화된다.

### UOW-007 테스트와 PBT 후보

- **목적**: 위치 매핑과 설정 변환 중심의 테스트 기반을 준비한다.
- **관련 스토리**: US-008
- **포함 컴포넌트**:
  - SyncMapper 테스트
  - configuration 테스트
  - PBT 후보 정리
- **주요 산출물 후보**:
  - `test/sync/SyncMapper.test.ts`
  - `test/config/configuration.test.ts`
  - `fast-check` 적용 후보
- **완료 기준**:
  - 위치 매핑 invariant 후보가 테스트로 표현된다.
  - 설정 기본값 병합과 유효 범위 보정이 테스트된다.
  - 나머지 PBT 후보는 후속 NFR Design에서 확정한다.

## 4. 작업 단위 경계 검증

| 검증 항목 | 결과 |
|---|---|
| 모든 Must 스토리 포함 | 예. UOW-001부터 UOW-004가 핵심 Must 스토리를 포함한다. |
| 번역 기능 독립 단위화 | 예. UOW-005로 분리했다. |
| 설정/명령 독립 추적 | 예. UOW-006으로 분리했다. |
| 테스트/PBT 후보 추적 | 예. UOW-007로 분리했다. |
| 단일 패키지 전략 반영 | 예. `src` 하위 기능별 모듈 구조를 기록했다. |
