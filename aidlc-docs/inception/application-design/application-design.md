# 애플리케이션 설계 통합 문서

## 1. 개요

이 문서는 VS Code Markdown Preview 확장의 Application Design 산출물을 통합한다. 설계는 자체 Webview 기반 preview를 우선하며, preview 안 번역 UI와 커서/스크롤 동기화를 명확한 컴포넌트 경계로 분리한다.

## 2. 설계 결정

| 항목 | 결정 |
|---|---|
| Preview 렌더링 | 자체 Webview 기반 preview |
| 번역 UI | `TranslationPanelController`와 `TranslationProvider` 별도 분리 |
| 동기화 | `SyncMapper`가 위치 계산, `PreviewManager`가 적용 |
| 타입 정의 | TypeScript interface 기반으로 입력/출력 명확화 |
| 명령/설정 | 초기에는 `ExtensionEntrypoint`가 직접 관리 |
| 테스트 상세 | 후속 Functional Design과 NFR Design에서 구체화 |

## 3. 주요 컴포넌트

- `ExtensionEntrypoint`: 확장 활성화, 명령 등록, 이벤트 구독, 설정 wiring
- `PreviewManager`: Markdown preview session 생성, 중복 방지, 갱신, sync 적용
- `MarkdownRenderer`: Markdown을 Webview HTML로 변환하고 anchor를 생성
- `SyncMapper`: editor line과 preview anchor의 근사 매핑 계산
- `TranslationPanelController`: 번역 UI 상태와 번역 요청 흐름 조정
- `TranslationProvider`: mock provider와 향후 Google provider 확장 경계
- `WebviewMessageRouter`: Webview와 extension host 간 메시지 라우팅
- `ExtensionLogger`: 오류와 진단 메시지 기록

## 4. 서비스 구조

### 4.1 Preview Orchestration

Markdown 문서 열림 이벤트를 받아 preview 생성, 렌더링, sync 적용을 조정한다.

### 4.2 Translation Display

preview 안 번역 UI 토글, mock 번역 요청, 결과 표시를 조정한다.

### 4.3 Command and Configuration Wiring

초기 구현에서는 `ExtensionEntrypoint`가 VS Code command와 configuration을 직접 연결한다.

## 5. 요구사항 대응

| 요구사항 | 설계 대응 |
|---|---|
| Markdown 자동 preview | `ExtensionEntrypoint`와 `PreviewManager` |
| IntelliJ 스타일 옆 배치 | `PreviewManager`의 Webview panel 생성 정책 |
| 커서/스크롤 동기화 | `SyncMapper`와 Webview scroll message |
| 확장 Markdown 렌더링 | `MarkdownRenderer` |
| preview 내 번역 표시 | `TranslationPanelController`, `TranslationProvider`, `WebviewMessageRouter` |
| 설정과 명령 | `ExtensionEntrypoint` 중심 wiring |
| 안정성 | `ExtensionLogger`, fallback message, 실패 격리 |

## 6. 산출물 링크

- `components.md`: 컴포넌트 책임과 요구사항 추적
- `component-methods.md`: TypeScript interface 초안과 메서드 목록
- `services.md`: 서비스 오케스트레이션 흐름
- `component-dependency.md`: 의존성 매트릭스와 데이터 흐름

## 7. 후속 단계 전달사항

- Units Generation에서는 이 컴포넌트 경계를 기준으로 작업 단위를 나눈다.
- Functional Design에서는 각 사용자 여정별 이벤트 흐름과 상태 변화를 상세화한다.
- NFR Requirements와 NFR Design에서는 Webview 보안, 렌더링 성능, 오류 격리, PBT 후보를 구체화한다.
- Code Generation에서는 실제 VS Code extension 프로젝트 구조에 맞춰 파일과 모듈을 배치한다.
