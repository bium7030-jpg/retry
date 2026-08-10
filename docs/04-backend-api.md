# 04. Node.js 백엔드 및 API 구현 지침

## 1. 목적

브라우저와 Supabase 사이에서 필요한 서버 기능을 제공하고, 비밀정보를 클라이언트에 노출하지 않는다.

## 2. 서버 역할

현재 서버의 주요 역할:

- 서버 실행
- 측정 기록 저장 요청 처리
- 서버 측 입력값 검증
- Supabase 연결
- 필요한 경우 OpenAI API 연결

## 3. 기록 저장 API

예시:

```http
POST /api/records
Content-Type: application/json
```

요청 예:

```json
{
  "distanceMeters": 20000,
  "startedAt": "2026-08-10T01:00:00.000Z",
  "endedAt": "2026-08-10T04:00:00.000Z"
}
```

서버는 다음을 검증한다.

- 거리값이 숫자인지
- 음수가 아닌지
- 날짜 형식이 유효한지
- 필수값이 존재하는지

## 4. 서버 응답

성공:

```json
{
  "success": true,
  "data": {
    "distanceMeters": 20000,
    "evaluation": "우수"
  }
}
```

실패:

```json
{
  "success": false,
  "error": {
    "code": "INVALID_INPUT",
    "message": "입력값을 확인해 주세요."
  }
}
```

실제 응답 구조를 변경할 경우 프론트엔드와 함께 수정한다.

## 5. OpenAI API

OpenAI API 키는 서버 환경변수에서만 읽는다.

브라우저 JavaScript에서 다음과 같은 코드를 작성하지 않는다.

```javascript
const apiKey = "실제 API 키";
```

현재 제품에서 AI 호출은 필수 기능이 아니다.

## 6. 오류 처리

서버는 내부 오류 내용을 사용자에게 그대로 노출하지 않는다.

예:
- 좋지 않은 방식: `TypeError: Cannot read properties of undefined...`
- 좋은 방식: `기록을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.`

서버 로그에는 디버깅에 필요한 정보를 남길 수 있다.

## 7. Vercel

Vercel 배포 구조에 맞게 서버 코드를 구성한다.

배포 방식과 런타임이 변경되면 `README` 또는 구현 문서에 실제 구조를 기록한다.

## 8. 완료 기준

- API가 정상 응답한다.
- 잘못된 입력을 거부한다.
- 서버 비밀키가 클라이언트에 노출되지 않는다.
- Supabase 저장 오류가 사용자에게 적절히 표시된다.
