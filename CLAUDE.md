# 프로젝트 에이전트 가이드

## AI-DLC 명령

사용자가 `/aidlc-workflow <요청>` 또는 `aidlc-workflow <요청>`을 입력하면, 다음 요청과 완전히 동일하게 처리한다.

```text
use aidlc <요청>
```

그 다음 `.aidlc/aidlc-rules/aws-aidlc-rules/core-workflow.md`를 읽고 따라 AI-DLC 워크플로를 시작하거나 재개한다.

## 언어 규칙

AI-DLC가 생성하는 모든 문서는 반드시 한글로 작성한다.

이 규칙은 `aidlc-docs/` 아래의 모든 산출물에 적용된다. 상태 추적, 감사 로그, 질문지, 요구사항, 사용자 스토리, 설계, 계획, 빌드/테스트 기록, 단계 완료 요약을 모두 포함한다.

코드 식별자와 주석은 프로젝트의 일반 언어 관례를 따를 수 있다.

## Codex + Claude 공동 작업

이 프로젝트는 Codex와 Claude가 동시에 작업할 수 있다.

- AI-DLC 워크플로 규칙의 단일 기준은 `.aidlc/aidlc-rules/aws-aidlc-rules/core-workflow.md`이다.
- 규칙 상세 디렉터리는 `.aidlc/aidlc-rules/aws-aidlc-rule-details/`를 사용한다.
- 공유 워크플로 상태 파일은 `aidlc-docs/aidlc-state.md`이다.
- 공유 감사 로그 파일은 `aidlc-docs/audit.md`이다.
- Codex 전용 또는 Claude 전용 AI-DLC 문서 트리를 별도로 만들지 않는다.
- AI-DLC 상태나 감사 파일을 갱신하기 전에는 현재 파일 내용을 먼저 읽고, 같은 파일에 이어서 갱신한다.
