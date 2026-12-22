# Skillherd 프론트엔드

React, TypeScript, Vite로 구성한 Skillherd 프론트엔드입니다.

## 개발 환경 실행

Node.js `22.20.0`에서 확인했습니다. 프로젝트 디렉터리에서 아래 명령을 순서대로 실행하세요.

```sh
npm ci
npm run dev
```

터미널에 표시된 주소를 브라우저에서 열면 홈 화면이 표시됩니다.

## 폴더 구조

```text
src/
├── main.tsx          React 시작점
├── App.tsx           화면 연결
├── index.css         전역 스타일
└── features/
    └── home/
        ├── HomePage.tsx
        └── HomePage.css
```

화면과 그 화면에서 사용하는 스타일은 같은 기능 폴더에 둡니다.

## 검증

```sh
npm run lint
npm run build
```

`lint`는 코드 규칙을 검사하고 `build`는 타입 검사 뒤 배포용 파일을 `dist/`에 생성합니다.
