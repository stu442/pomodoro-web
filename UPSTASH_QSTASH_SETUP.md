# Upstash QStash 기반 푸시 알림 배포 가이드

## 📋 완료된 코드 변경사항

- ✅ `@upstash/qstash` 패키지 설치 완료
- ✅ `/api/subscribe` QStash delay 메시지 스케줄링으로 변경
- ✅ `/api/push` cron 핸들러에서 QStash webhook 핸들러로 리팩토링
- ✅ `/api/cancel` QStash 메시지 취소 기능 추가
- ✅ `vercel.json`에서 cron job 제거 완료
- ✅ 빌드 테스트 통과

## 🚀 배포를 위해 해야할 일

### 1. Upstash QStash 설정

#### 1-1. Upstash Console에서 QStash 생성
1. [Upstash Console](https://console.upstash.com/) 접속
2. "QStash" 탭 클릭
3. "Create QStash" 버튼 클릭
4. 프로젝트와 연결

#### 1-2. QStash 토큰 확인
QStash 대시보드에서 다음 정보 복사:
- `QSTASH_TOKEN`
- `QSTASH_CURRENT_SIGNING_KEY` (보안용, 선택사항)
- `QSTASH_NEXT_SIGNING_KEY` (보안용, 선택사항)

### 2. Vercel 환경변수 추가

Vercel 대시보드 > 프로젝트 설정 > Environment Variables에서 다음 추가:

```bash
# 필수: QStash 토큰
QSTASH_TOKEN=your_qstash_token_here

# 선택사항: 프로덕션 보안을 위한 서명 키
QSTASH_CURRENT_SIGNING_KEY=your_current_signing_key
QSTASH_NEXT_SIGNING_KEY=your_next_signing_key

# 기존 환경변수들 (이미 설정되어 있어야 함)
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key  
VAPID_SUBJECT=your_vapid_subject
KV_REST_API_URL=your_upstash_redis_url
KV_REST_API_TOKEN=your_upstash_redis_token
```

### 3. 배포 및 테스트

#### 3-1. 코드 배포
```bash
git add .
git commit -m "feat: QStash 기반 푸시 알림으로 리팩토링

- cron job 대신 QStash delay 사용
- 정확한 타이밍의 푸시 알림 구현
- 서버 리소스 절약"

git push origin develop
```

#### 3-2. Vercel 배포 확인
1. Vercel 대시보드에서 배포 상태 확인
2. 환경변수가 모두 설정되었는지 확인
3. 함수 로그에서 에러가 없는지 확인

#### 3-3. 기능 테스트
1. 뽀모도로 타이머 시작
2. 브라우저 탭 닫기 또는 백그라운드로 이동
3. 설정한 시간 후 푸시 알림이 정확히 오는지 확인

## 📱 새로운 작동 방식

### 기존 방식 (문제점)
```
타이머 시작 → Redis에 저장 → Vercel cron (1분마다) → 체크 후 알림
```
❌ 부정확한 타이밍 (최대 1분 오차)  
❌ 지속적인 서버 리소스 사용  
❌ Vercel Pro 플랜 필요

### 새로운 방식 (개선점)
```
타이머 시작 → QStash delay 메시지 스케줄링 → 정확한 시간에 webhook 호출 → 알림
```
✅ 정확한 타이밍 (초 단위 정확도)  
✅ 필요할 때만 서버 실행  
✅ Vercel Hobby 플랜에서도 작동

## 🔧 주요 API 변경사항

### `/api/subscribe` 
- QStash delay 메시지 생성
- Redis에 QStash 메시지 ID 저장 (취소용)

### `/api/push`
- QStash webhook 핸들러로 변경
- 서명 검증 추가 (프로덕션 보안)
- 단일 세션 처리로 간소화

### `/api/cancel`
- QStash 메시지 취소 기능 추가
- Redis 데이터 완전 정리

## 🚨 주의사항

### 개발 vs 프로덕션
- 개발환경: QStash 서명 검증 비활성화
- 프로덕션: 서명 검증 활성화 권장

### 브라우저 지원
- ✅ Chrome/Edge: 완전 지원
- ✅ Firefox: 완전 지원  
- ⚠️ Safari (iOS): 제한적 지원 (iOS 16.4+)

### 환경변수 누락 시 증상
- `QSTASH_TOKEN` 없음: 타이머 예약 실패
- Redis 설정 없음: 데이터 저장 실패
- VAPID 키 없음: 푸시 알림 전송 실패

## 📞 문제 해결

### 알림이 오지 않는 경우
1. Vercel 함수 로그 확인
2. QStash 대시보드에서 메시지 상태 확인  
3. 브라우저 알림 권한 확인
4. HTTPS 환경에서 테스트

### QStash 메시지 확인 방법
1. Upstash Console > QStash > Messages 탭
2. 스케줄된 메시지 목록에서 상태 확인
3. 실패한 메시지의 에러 로그 확인

## 📈 성능 개선 효과

- **정확도**: 1분 → 1초 이내 오차
- **리소스**: 지속적 실행 → 필요시에만 실행
- **비용**: cron job 비용 → QStash 사용량 기반
- **안정성**: cron 의존성 제거 → 독립적 메시지 큐

## 🎯 다음 단계 (선택사항)

- [ ] QStash 재시도 정책 커스터마이징
- [ ] 알림 템플릿 다양화
- [ ] 사용 통계 수집
- [ ] 다중 타이머 지원