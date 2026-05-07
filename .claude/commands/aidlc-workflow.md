---
description: 공유 AI-DLC 워크플로를 실행하고 모든 산출물을 한글로 작성
argument-hint: <요청>
---

이 명령은 사용자가 다음과 같이 입력한 것과 동일하게 처리한다.

```text
use aidlc $ARGUMENTS
```

`.aidlc/aidlc-rules/aws-aidlc-rules/core-workflow.md`를 읽고 따른다.

AI-DLC가 생성하는 모든 문서와 사용자에게 보여주는 AI-DLC 워크플로 메시지는 반드시 한글로 작성한다.

공유 프로젝트 상태와 감사 파일을 사용한다.

- `aidlc-docs/aidlc-state.md`
- `aidlc-docs/audit.md`

Claude 전용 AI-DLC 문서 트리를 만들지 않는다. Codex와 같은 `aidlc-docs/` 산출물을 통해 조율한다.
