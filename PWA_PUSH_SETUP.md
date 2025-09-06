# PWA 푸시 알림 배포 설정 가이드

이 문서는 Pomodoro PWA의 백그라운드 푸시 알림 기능을 Vercel에 배포하기 위해 필요한 설정 단계를 안내합니다.

## 📋 구현 완료된 기능

- ✅ Vercel Serverless API Routes (`/api/subscribe`, `/api/push`, `/api/cancel`)
- ✅ VAPID 키 생성 및 환경변수 설정
- ✅ Service Worker에 push 이벤트 핸들러 추가
- ✅ 클라이언트 푸시 구독 관리 훅 (`usePushSubscription`)
- ✅ 타이머 훅과 푸시 알림 연동
- ✅ Vercel cron job 설정 (1분마다 실행)
- ✅ Upstash Redis로 데이터 저장소 마이그레이션 완료
- ✅ 빌드 테스트 완료

## 🚀 배포 전 필수 설정

### 1. Vercel 환경변수 설정

Vercel 대시보드 > 프로젝트 설정 > Environment Variables에서 다음 변수들을 추가하세요:

```bash
# Server-side VAPID 키
VAPID_PUBLIC_KEY=XXX
VAPID_PRIVATE_KEY=XXX
VAPID_SUBJECT=XXX

# Upstash Redis 연결 정보 (기존 KV 환경변수명 유지)
KV_REST_API_URL=XXX
KV_REST_API_TOKEN=XXX
```

### 2. Upstash Redis 데이터베이스 생성

1. Vercel 대시보드 > Storage 탭으로 이동
2. "Create Database" > "Upstash Redis" 선택 (또는 직접 Upstash 사이트에서 생성)
3. 데이터베이스 이름 설정 (예: `pomodoro-timers`)
4. 생성 후 프로젝트에 연결
5. Redis 환경변수가 자동으로 프로젝트에 추가됨

**참고**: 기존 KV 환경변수명(`KV_REST_API_URL`, `KV_REST_API_TOKEN`)을 그대로 사용하여 호환성 유지

### 3. 클라이언트 환경변수 업데이트 (선택사항)

현재 `.env.local`에 기존 VAPID 키와 새 키가 모두 있습니다:

```bash
# 기존 키 (제거 가능)
VITE_VAPID_PUBLIC_KEY=USER_ENV

# 새 키로 통일하려면:
VITE_VAPID_PUBLIC_KEY=USER_ENV
```

## 📱 사용 방법

### 사용자 경험 플로우

1. **앱 첫 방문**: 알림 권한 자동 요청
2. **타이머 시작**: 백그라운드 푸시 알림 자동 예약
3. **앱 종료**: 예약된 시간에 푸시 알림 발송
4. **알림 수신**: 앱이 꺼져있어도 알림 받음

### 개발자 테스트 방법

```bash
# 로컬 개발 서버 실행
npm run dev

# 타이머 시작 후 즉시 테스트하려면 API 직접 호출
curl -X GET http://localhost:3000/api/push
```

## 🔧 기술적 세부사항

### 데이터 저장소
- **Upstash Redis**: 타이머 데이터 및 활성 구독 정보 저장
- **환경변수**: 기존 KV 환경변수명 유지 (`KV_REST_API_URL`, `KV_REST_API_TOKEN`)
- **패키지**: `@upstash/redis` 사용

### API 엔드포인트
- `POST /api/subscribe` - 푸시 구독 등록 및 타이머 예약
- `GET /api/push` - 만료된 타이머 체크 및 알림 발송 (cron)
- `POST /api/cancel` - 타이머 취소

### Cron Job 설정
```json
{
  "crons": [
    {
      "path": "/api/push",
      "schedule": "* * * * *"
    }
  ]
}
```

### Service Worker
- 경로: `public/sw.js`
- 기능: Push 이벤트 처리, 알림 표시, 클릭 이벤트 처리

## 🚨 주의사항

### 브라우저 지원
- ✅ Chrome/Edge: 완전 지원
- ✅ Firefox: 완전 지원  
- ⚠️ Safari (iOS): 제한적 지원 (iOS 16.4+)

### 보안 요구사항
- HTTPS 환경에서만 동작
- 사용자 명시적 권한 필요
- VAPID 키 보안 관리 필수

### 제한사항
- iOS Safari는 PWA 설치 후에만 백그라운드 푸시 가능
- 브라우저별 알림 표시 방식 차이 존재

## 📞 문제 해결

### 자주 발생하는 문제

1. **알림이 오지 않음**
   - HTTPS 환경 확인
   - 브라우저 알림 권한 확인
   - Upstash Redis 연결 상태 확인

2. **빌드 에러**
   - Service Worker의 `self.__WB_MANIFEST` 포함 확인
   - VAPID 키 형식 확인

3. **cron이 실행되지 않음**
   - Vercel Pro 플랜 필요 (Hobby 플랜에서는 cron 제한)
   - 로그에서 API 호출 상태 확인
   - Upstash Redis 환경변수 설정 확인

## 📈 향후 개선 가능사항

- [ ] 알림 커스터마이징 옵션
- [ ] 통계 및 사용 패턴 분석
- [ ] 다중 타이머 지원
- [ ] 알림 히스토리 기능