# Skillherd 프론트엔드

React, TypeScript, Vite로 구성한 Skillherd 프론트엔드입니다.

## 개발 환경 실행

Node.js `22.20.0`에서 확인했습니다. 프로젝트 디렉터리에서 아래 명령을 순서대로 실행하세요.

```sh
npm ci
npm run dev
```

터미널에 표시된 주소를 브라우저에서 열면 온보딩 화면이 표시됩니다.

## 화면 미리보기

1. **깃허브로 로그인하기**를 누르고 Ranch 이름과 예시 저장소를 선택해 Ranch를 생성합니다.
2. 생성한 Ranch를 열고 팀원 검색창에 `member@`를 입력하면 초대할 사용자와 권한을 선택할 수 있습니다.
3. **팀원들의 SKILL 자동으로 가져오기**를 누른 뒤 **현재 등록된 SKILL들 검사하기**를 선택합니다.
4. 검사가 끝나면 **상세 조회**에서 SKILL을 펼칩니다. 작업 블록을 눌러 하위 작업을 열고 빈 영역을 드래그하거나 스크롤해 조건과 정책의 근거를 확인할 수 있습니다.

GitHub 로그인과 저장소 연결, 팀원 초대, 검사 결과에는 예시 데이터를 사용합니다. 실제 초대 메일은 발송되지 않습니다. 나만의 SKILL과 Ranch별 공통 SKILL은 따로 편집되며, 새로고침하거나 왼쪽 위 Skillherd 로고를 누르면 이번 세션의 변경 사항이 초기화됩니다.

## 폴더 구조

```text
src/
├── main.tsx          React 시작점
├── App.tsx           화면 연결
├── index.css         전역 스타일
├── assets/           일러스트와 아이콘
├── components/       공용 모달, 로고, 아이콘
└── features/
    ├── onboarding/   로그인과 서비스 소개
    ├── dashboard/    Ranch 목록과 사용자 메뉴
    ├── ranch/        Ranch 상세와 팀원 관리
    ├── skills/       개인·공통 SKILL 탐색기와 파일 편집
    └── inspection/   검사 진행, 결과, 작업 다이어그램
```

화면과 그 화면에서 사용하는 스타일은 같은 기능 폴더에 둡니다.

## 검증

```sh
npm run lint
npm run build
```

`lint`는 코드 규칙을 검사하고 `build`는 타입 검사 뒤 배포용 파일을 `dist/`에 생성합니다.
