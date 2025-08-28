# 🍅 포모도로 웹 타이머

[![React](https://img.shields.io/badge/React-19.1.1-61DAFB?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7.1.2-646CFF?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1.12-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)

집중력 향상을 위한 포모도로 타이머와 편안한 환경음을 제공하는 웹 애플리케이션입니다.

## ✨ 주요 기능

### 🎯 포모도로 타이머
- **25분 집중 + 5분 휴식** 사이클로 최적화된 생산성 관리
- **세션 타입 선택**: 집중 시간, 짧은 휴식, 긴 휴식
- **유연한 시간 설정**: 1분~999분까지 사용자 정의 가능
- **직관적인 컨트롤**: 시작/일시정지/재시작/리셋 기능

### 🎵 환경음 플레이어
- **다양한 환경음**: 커피샵, 모닥불, 숲속, 밤, 빗소리
- **화이트노이즈**: 코드로 생성되는 집중 향상 백색소음
- **볼륨 조절**: 개별 소리별 볼륨 제어
- **반투명 스크롤바**: 깔끔한 UI로 선택 목록 제공

### 🎨 디자인 특징
- **글래스모피즘 디자인**: 반투명 유리 효과로 세련된 UI
- **랜덤 배경**: 매번 다른 분위기의 cozy한 배경 이미지
- **반응형 레이아웃**: 모든 화면 크기에 최적화
- **다크 테마**: 눈의 피로를 줄이는 어두운 색상 테마

## 🛠 기술 스택

| 영역 | 기술 |
|------|------|
| **프론트엔드** | React 19, TypeScript 5.8 |
| **빌드 도구** | Vite 7.1 |
| **스타일링** | Tailwind CSS 4.1, CSS-in-JS |
| **아이콘** | Lucide React |
| **테스팅** | Vitest, React Testing Library |
| **린팅** | ESLint, TypeScript ESLint |
| **오디오** | Web Audio API |

## 🚀 시작하기

### 사전 요구사항
- Node.js 18+ 
- npm 또는 yarn

### 설치 및 실행

```bash
# 레포지토리 클론
git clone <repository-url>
cd pomodoro-web

# 의존성 설치
npm install

# 개발 서버 시작
npm run dev
```

애플리케이션이 `http://localhost:5173`에서 실행됩니다.

### 기타 명령어

```bash
# 프로덕션 빌드
npm run build

# 빌드 미리보기
npm run preview

# 테스트 실행
npm test

# 테스트 UI로 실행
npm run test:ui

# 린트 검사
npm run lint
```

## 📁 프로젝트 구조

```
src/
├── features/              # 기능별 모듈
│   ├── pomodoro/         # 포모도로 타이머
│   │   ├── components/   # UI 컴포넌트
│   │   ├── hooks/        # 비즈니스 로직 훅
│   │   └── __tests__/    # 테스트 파일
│   └── ambient-sounds/   # 환경음 플레이어
│       ├── components/   # UI 컴포넌트
│       ├── hooks/        # 오디오 로직 훅
│       ├── types/        # 타입 정의
│       └── __tests__/    # 테스트 파일
├── components/           # 공통 컴포넌트
│   ├── ui/              # UI 컴포넌트
│   └── Background3D.tsx # 3D 배경 (미사용)
├── shared/              # 공통 유틸리티
└── test/                # 테스트 설정
```

## 🎯 포모도로 타이머 사용법

1. **세션 타입 선택**: 집중/짧은휴식/긴휴식 중 선택
2. **시간 설정**: +/- 버튼으로 원하는 시간 설정
3. **타이머 시작**: 재생 버튼으로 타이머 시작
4. **집중 또는 휴식**: 타이머가 끝날 때까지 활동
5. **다음 세션**: 자동으로 다음 세션으로 전환 또는 수동 선택

### 💡 포모도로 기법이란?
포모도로 기법은 25분 집중 + 5분 휴식을 반복하는 시간 관리 기술입니다:
- 🍅 25분 집중 → 5분 휴식 (4회 반복)
- 🍅 4세트 완료 후 → 15-30분 긴 휴식
- 집중력 향상과 번아웃 방지에 효과적

## 🎵 환경음 사용법

1. **드롭다운 열기**: 환경음 플레이어의 현재 선택된 소리 클릭
2. **소리 선택**: 원하는 환경음 선택
3. **재생/정지**: 재생 버튼으로 컨트롤
4. **볼륨 조절**: 슬라이더로 볼륨 조절

### 🔊 지원하는 환경음
- ☕ **커피샵** - 카페의 편안한 분위기
- 🔥 **모닥불** - 따뜻한 모닥불 소리  
- 🌲 **숲속** - 평화로운 숲의 소리
- 🌙 **밤** - 고요한 밤의 소리
- 🌧️ **비** - 차분한 빗소리
- ⚪ **화이트노이즈** - 집중력 향상을 위한 백색소음

## 🎵 환경음 추가하기

새로운 환경음을 추가하려면:

1. **오디오 파일 준비**
   - 포맷: MP3 (권장)
   - 길이: 30초 ~ 2분
   - 루프 재생 가능하도록 편집
   - 볼륨 정규화 필요

2. **파일 위치**
   ```
   public/sounds/
   ├── coffeeshop.mp3
   ├── fireplace.mp3
   ├── forest.mp3
   ├── night.mp3
   └── rain.mp3
   ```

3. **코드 수정** (새 소리 타입 추가 시)
   ```typescript
   // src/features/ambient-sounds/types/index.ts
   export const SoundType = {
     // 기존 소리들...
     NEW_SOUND: 'newsound',
   } as const
   
   export const SOUND_CONFIGS = {
     // 기존 설정들...
     [SoundType.NEW_SOUND]: {
       id: SoundType.NEW_SOUND,
       name: '새 소리',
       description: '새 소리 설명',
       icon: '🎵',
       audioUrl: '/sounds/newsound.mp3'
     }
   }
   ```

## 🧪 테스트

프로젝트는 포괄적인 테스트 커버리지를 제공합니다:

- **Unit Tests**: 비즈니스 로직 훅 테스트
- **Component Tests**: React 컴포넌트 렌더링 및 상호작용 테스트
- **Integration Tests**: 기능 간 통합 테스트

```bash
# 모든 테스트 실행
npm test

# 특정 파일 테스트
npm test -- pomodoro

# 테스트 커버리지 확인
npm test -- --coverage
```

## 🏗 아키텍처

### 📦 모듈화 설계
- **Feature-based** 폴더 구조로 관심사 분리
- **Custom Hooks**로 비즈니스 로직 캡슐화
- **TypeScript**로 타입 안정성 보장

### 🔊 오디오 처리
- **Web Audio API**: 화이트노이즈 실시간 생성
- **HTML Audio**: 환경음 파일 재생
- **볼륨 컨트롤**: 개별 오디오 소스 제어

### 🎨 스타일링 전략
- **Tailwind CSS**: 유틸리티 퍼스트 CSS 프레임워크
- **Glass Morphism**: 현대적인 반투명 디자인
- **Responsive Design**: 모든 디바이스 지원

## 🔧 개발 가이드

### 코딩 컨벤션
- **TypeScript Strict Mode** 사용
- **ESLint + Prettier** 코드 포맷팅
- **Feature 기반** 모듈 구성
- **Test-Driven Development** 권장

### 새 기능 추가
1. `src/features/` 에 새 기능 폴더 생성
2. `hooks/`, `components/`, `types/` 구조 따르기  
3. 테스트 파일 작성 (`__tests__/`)
4. `index.ts`로 public API 정의

## 🎨 커스터마이징

### 테마 수정
Tailwind CSS 설정을 통해 색상 테마를 변경할 수 있습니다:
```css
/* src/index.css */
:root {
  --primary-color: #your-color;
  --glass-bg: rgba(255, 255, 255, 0.1);
}
```

### 배경 이미지 변경
```
public/background/
├── image1.png
├── image2.png
└── image3.png
```

## 📱 반응형 지원

- **모바일**: 320px ~ 768px
- **태블릿**: 768px ~ 1024px  
- **데스크톱**: 1024px+

## 🚀 배포

### 빌드
```bash
npm run build
```
`dist/` 폴더에 최적화된 정적 파일이 생성됩니다.

## 🙏 감사의 말

- [React](https://reactjs.org/) - 사용자 인터페이스 구축
- [Vite](https://vitejs.dev/) - 빠른 개발 환경
- [Tailwind CSS](https://tailwindcss.com/) - 유틸리티 퍼스트 CSS
- [Lucide](https://lucide.dev/) - 아름다운 아이콘 세트
- [Pomodoro Technique](https://francescocirillo.com/pages/pomodoro-technique) - 시간 관리 기법

---

💻 **Happy Coding!** 🍅

*더 나은 집중과 생산성을 위한 포모도로 타이머*