# 01. 프로젝트 구조 및 생성 지침

## 1. 목표

HTML/CSS/JavaScript 기반의 단순하고 이해하기 쉬운 구조로 프로젝트를 만든다.

## 2. 권장 구조

```text
walking-exercise/
├─ public/
│  ├─ index.html
│  ├─ css/
│  │  └─ style.css
│  └─ js/
│     └─ app.js
├─ server/
│  ├─ server.js
│  ├─ routes/
│  │  └─ records.js
│  └─ services/
│     ├─ distance.js
│     └─ supabase.js
├─ docs/
├─ .env.example
├─ .gitignore
├─ package.json
├─ AGENTS.md
└─ PRD.md
```

실제 구현에서 필요하지 않은 파일은 만들지 않는다.

## 3. 역할

### `public/index.html`
사용자에게 보이는 기본 화면.

### `public/css/style.css`
모든 기본 스타일.

### `public/js/app.js`
버튼 이벤트, 위치정보 요청, 거리 표시, 평가 표시 등 브라우저 기능.

### `server/server.js`
Node.js 서버 진입점.

### `server/routes/records.js`
측정 기록 저장 API.

### `server/services/distance.js`
거리 계산과 평가 판정에 필요한 서버 측 공통 로직.

### `server/services/supabase.js`
Supabase 연결 처리.

## 4. 의존성 원칙

필요한 패키지만 설치한다.

패키지를 추가할 때:
1. 왜 필요한지 확인한다.
2. 기존 HTML/CSS/JS만으로 가능한지 먼저 검토한다.
3. 불필요한 UI 프레임워크를 설치하지 않는다.

## 5. 실행

`package.json`에 다음과 같은 실행 명령을 제공한다.

```bash
npm install
npm run dev
```

정확한 명령은 실제 서버 구성에 맞게 작성하되 문서와 일치시킨다.

## 6. 환경변수

`.env.example`에 필요한 환경변수 이름만 기록한다.

예:

```env
OPENAI_API_KEY=
SUPABASE_URL=
SUPABASE_ANON_KEY=
```

실제 키는 저장소에 넣지 않는다.
