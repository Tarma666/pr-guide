# 로컬 컨시어지 플랫폼 — 설계 문서

> 작성일: 2025
> 버전: v1.1

---

## 1. 확정 스택

| 영역 | 기술 |
|------|------|
| 앱 shell | React Native |
| 프론트 | React (WebView) |
| 백엔드 | Node.js |
| DB | MySQL |
| 상태관리 | Zustand |
| UI | Tailwind CSS + Shadcn/ui |
| 언어 | JavaScript |
| 이미지 스토리지 | Cloudflare R2 (추후 AWS S3 전환 가능) |
| 인증 | 소셜 로그인 (Google, Kakao, Naver, Apple) + 이메일 인증 |
| 토큰 관리 | httpOnly cookie |
| 실시간 채팅 | Socket.io |
| 푸시알림 | FCM (Firebase Cloud Messaging) |

---

## 2. 용어 정의

| 용어 | 설명 |
|------|------|
| 여행자 | 서비스를 이용하는 여행객 |
| 가이드 | 현지인 서비스 제공자 |
| 브로셔 | 가이드가 등록하는 서비스 상품 |

> 같은 유저가 여행자 ↔ 가이드 역할 전환 가능 (에어비앤비 호스트 전환 방식)

---

## 3. 서비스 핵심 플로우

```
여행자가 브로셔 탐색
→ 원하는 날짜로 예약 신청 (booking request)
→ 가이드에게 알림
→ 부킹 전 제한적 채팅 가능 (텍스트 + 템플릿만, 이미지 불가)
→ 가이드 수락/거절
→ 거절 시 종료
→ 수락 시 bookings 생성 (confirmed)
→ 부킹 후 본격 채팅 가능 (텍스트 + 이미지 + 링크)
→ 서비스 완료 → completed
→ 리뷰 작성 가능
```

---

## 4. 페이지 구조 및 URL

### 공통 (로그인 전)
- `/` — 랜딩
- `/auth/login` — 로그인
- `/auth/register` — 회원가입

### 여행자 모드
- `/explore` — 브로셔 탐색 (메인)
- `/explore/:id` — 브로셔 상세
- `/chats` — 채팅 목록
- `/chats/:id` — 채팅 상세
- `/bookings` — 예약 현황

### 가이드 모드
- `/guide/brochures` — 내 브로셔 관리
- `/guide/brochures/new` — 브로셔 등록
- `/guide/brochures/:id/edit` — 브로셔 수정
- `/guide/bookings` — 예약 관리

### 공통 (로그인 후)
- `/profile` — 프로필
- `/reviews` — 리뷰 관리
- `/settings` — 설정

> 역할 전환은 URL이 아닌 헤더 UI에서 처리 (에어비앤비 방식)
> 채팅은 여행자/가이드 공통 `/chats` 사용

---

## 5. 폴더 구조

```
src/
├── assets/
├── components/
│   ├── common/
│   ├── layout/
│   └── features/
│       ├── brochure/
│       ├── chat/
│       ├── booking/
│       └── review/
├── pages/
│   ├── auth/
│   ├── explore/
│   ├── chat/
│   ├── booking/
│   ├── guide/
│   ├── profile/
│   ├── reviews/
│   └── settings/
├── hooks/
├── stores/
├── services/
├── utils/
├── constants/
└── router/
```

---

## 6. Zustand Store 설계

### authStore.js
```
- user: { id, name, email, profileImage } (초기값 null)
- role: 'traveler' | 'guide' (초기값 'traveler')
- isLoggedIn: boolean (초기값 false)
- 액션: setUser, setRole, setIsLoggedIn, logout
```
> accessToken은 httpOnly cookie로 관리 (store에 담지 않음)

### chatStore.js
```
- chatList: [] (초기값 빈 배열)
- unreadCount: number (초기값 0)
- activeChatId: string (초기값 null)
- 액션: setChatList, setUnreadCount, setActiveChatId
```

### bookingStore.js
```
- bookingList: [] (초기값 빈 배열)
- activeBooking: {} (초기값 null)
- 액션: setBookingList, setActiveBooking
```

### uiStore.js
```
- isLoading: boolean (초기값 false)
- modal: { isOpen: false, type: null, data: null }
- toast: { isVisible: false, message: '', type: null }
- 액션: setLoading, openModal, closeModal, showToast, hideToast
```

---

## 7. DB 스키마

### users
```
id              INT, PK, AUTO_INCREMENT
email           VARCHAR(255), UNIQUE, NOT NULL
password        VARCHAR(255), NULL
provider        VARCHAR(50), NULL
provider_id     VARCHAR(255), NULL
name            VARCHAR(100), NOT NULL
profile_image   VARCHAR(500), NULL
gender          ENUM('male','female','other'), NULL
birth_date      DATE, NULL
nationality     VARCHAR(100), NULL
points          INT, DEFAULT 0
email_verified  TINYINT(1), DEFAULT 0
fcm_token       VARCHAR(255), NULL
created_at      DATETIME, DEFAULT NOW()
updated_at      DATETIME, DEFAULT NOW() ON UPDATE NOW()
```

### user_languages
```
id              INT, PK, AUTO_INCREMENT
user_id         INT, FK → users.id, NOT NULL
language        VARCHAR(50), NOT NULL
level           ENUM('native','conversational','translation'), NOT NULL
```

### brochures
```
id                  INT, PK, AUTO_INCREMENT
user_id             INT, FK → users.id, NOT NULL
title               VARCHAR(255), NOT NULL
thumbnail           VARCHAR(500), NOT NULL
content             LONGTEXT, NOT NULL
online_price        INT, NOT NULL
offline_available   TINYINT(1), DEFAULT 0
offline_price       INT, NULL
region              VARCHAR(100), NOT NULL
language_level      ENUM('native','conversational','translation'), NOT NULL
status              ENUM('active','inactive'), DEFAULT 'active'
created_at          DATETIME, DEFAULT NOW()
updated_at          DATETIME, DEFAULT NOW() ON UPDATE NOW()
```

### brochure_languages
```
id              INT, PK, AUTO_INCREMENT
brochure_id     INT, FK → brochures.id, NOT NULL
language        VARCHAR(50), NOT NULL
```

### brochure_images
```
id              INT, PK, AUTO_INCREMENT
brochure_id     INT, FK → brochures.id, NOT NULL
image_url       VARCHAR(500), NOT NULL
sort_order      INT, DEFAULT 0
created_at      DATETIME, DEFAULT NOW()
```

### brochure_availability
```
id              INT, PK, AUTO_INCREMENT
brochure_id     INT, FK → brochures.id, NOT NULL
day_of_week     TINYINT, NULL
specific_date   DATE, NULL
is_available    TINYINT(1), DEFAULT 1
created_at      DATETIME, DEFAULT NOW()
```

### bookings
```
id              INT, PK, AUTO_INCREMENT
traveler_id     INT, FK → users.id, NOT NULL
guide_id        INT, FK → users.id, NOT NULL
brochure_id     INT, FK → brochures.id, NOT NULL
mode            ENUM('online','offline'), NOT NULL
status          ENUM('pending','confirmed','cancelled','completed'), NOT NULL, DEFAULT 'pending'
start_date      DATE, NOT NULL
end_date        DATE, NOT NULL
price           INT, NOT NULL
payment_id      INT, NULL
created_at      DATETIME, DEFAULT NOW()
updated_at      DATETIME, DEFAULT NOW() ON UPDATE NOW()
```

### booking_agreements
```
id              INT, PK, AUTO_INCREMENT
chat_id         INT, FK → chats.id, NOT NULL
proposed_by     INT, FK → users.id, NOT NULL
start_date      DATE, NOT NULL
end_date        DATE, NOT NULL
price           INT, NOT NULL
note            TEXT, NULL
status          ENUM('proposed','accepted','rejected'), DEFAULT 'proposed'
created_at      DATETIME, DEFAULT NOW()
```

### chats
```
id              INT, PK, AUTO_INCREMENT
traveler_id     INT, FK → users.id, NOT NULL
guide_id        INT, FK → users.id, NOT NULL
brochure_id     INT, FK → brochures.id, NOT NULL
booking_id      INT, FK → bookings.id, NULL
travel_date     DATE, NOT NULL
party_size      INT, NOT NULL
request         TEXT, NULL
status          ENUM('inquiring','booked'), DEFAULT 'inquiring'
created_at      DATETIME, DEFAULT NOW()
```

### messages
```
id              INT, PK, AUTO_INCREMENT
chat_id         INT, FK → chats.id, NOT NULL
sender_id       INT, FK → users.id, NOT NULL
content         TEXT, NULL
content_type    ENUM('text','image','link'), DEFAULT 'text'
image_url       VARCHAR(500), NULL
is_read         TINYINT(1), DEFAULT 0
created_at      DATETIME, DEFAULT NOW()
```

### message_templates
```
id              INT, PK, AUTO_INCREMENT
content         VARCHAR(255), NOT NULL
sort_order      INT, DEFAULT 0
is_active       TINYINT(1), DEFAULT 1
created_at      DATETIME, DEFAULT NOW()
updated_at      DATETIME, DEFAULT NOW() ON UPDATE NOW()
```

### brochure_reviews
```
id              INT, PK, AUTO_INCREMENT
brochure_id     INT, FK → brochures.id, NOT NULL
booking_id      INT, FK → bookings.id, NOT NULL
reviewer_id     INT, FK → users.id, NOT NULL
rating          TINYINT, NOT NULL
comment         TEXT, NULL
created_at      DATETIME, DEFAULT NOW()

UNIQUE KEY (booking_id, reviewer_id)
```
> 작성 조건: 부킹 완료 후 30일 이내 / 알림 넛지 있음

### guide_reviews
```
id              INT, PK, AUTO_INCREMENT
guide_id        INT, FK → users.id, NOT NULL
booking_id      INT, FK → bookings.id, NOT NULL
reviewer_id     INT, FK → users.id, NOT NULL
rating          TINYINT, NOT NULL
comment         TEXT, NULL
created_at      DATETIME, DEFAULT NOW()

UNIQUE KEY (booking_id, reviewer_id)
```
> 작성 조건: 부킹 완료 후 기간 제한 없음 / 알림 없음 / 자유롭게

---

## 8. 리뷰 구조

브로셔 = 상품 리뷰 / 가이드 = 판매자 리뷰 개념으로 분리

가이드 탐색 페이지 표시 방식:
```
Tarma        [브로셔 아이콘] 4.0    [가이드 아이콘] 3.8
```

---

## 9. API 구조

### 인증 (Auth)
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/google
POST   /api/auth/kakao
POST   /api/auth/naver
POST   /api/auth/apple
POST   /api/auth/verify-email
POST   /api/auth/refresh
```
> Line, Facebook은 글로벌 확장 시점에 추가

### 유저 (Users)
```
GET    /api/users/me
PUT    /api/users/me
DELETE /api/users/me
PUT    /api/users/me/role
GET    /api/users/:id
GET    /api/users/:id/reviews
GET    /api/users/me/languages
POST   /api/users/me/languages
DELETE /api/users/me/languages/:id
```

공개 정보 (`/api/users/:id`): 이름, 프로필 이미지, 국적, 성별, 언어, 브로셔 목록, 리뷰
비공개 정보 (`/api/users/me`): 이메일, 생년월일, 포인트

### 브로셔 (Brochures)
```
GET    /api/brochures
GET    /api/brochures/:id
POST   /api/brochures
PUT    /api/brochures/:id
DELETE /api/brochures/:id
GET    /api/brochures/me
PUT    /api/brochures/:id/status
POST   /api/brochures/:id/images
DELETE /api/brochures/:id/images/:imageId
GET    /api/brochures/:id/availability
POST   /api/brochures/:id/availability
DELETE /api/brochures/:id/availability/:availId
GET    /api/brochures/:id/reviews
```
> 필터링: GET /api/brochures?region=seoul&language=ja&mode=online

### 채팅 (Chats)
```
GET    /api/chats
GET    /api/chats/:id
POST   /api/chats
DELETE /api/chats/:id
GET    /api/chats/:id/messages
POST   /api/chats/:id/messages
PUT    /api/chats/:id/messages/read
GET    /api/chats/:id/agreements
POST   /api/chats/:id/agreements
PUT    /api/chats/:id/agreements/:agreementId
```

### 예약 (Bookings)
```
GET    /api/bookings
GET    /api/bookings/:id
POST   /api/bookings
PUT    /api/bookings/:id/status
GET    /api/bookings/traveler
GET    /api/bookings/guide
```

### 리뷰 (Reviews)
```
GET    /api/reviews/brochures/:brochureId
POST   /api/reviews/brochures/:brochureId
DELETE /api/reviews/brochures/:reviewId
GET    /api/reviews/guides/:guideId
POST   /api/reviews/guides/:guideId
DELETE /api/reviews/guides/:reviewId
```

---

## 10. WebSocket 구조 (Socket.io)

### 연결 및 인증
```
connect           -- 소켓 연결 (httpOnly cookie로 자동 인증)
disconnect        -- 소켓 연결 해제
```

### 채팅방
```
// 클라이언트 → 서버
join:chat         -- 채팅방 입장 (chat_id)
leave:chat        -- 채팅방 퇴장 (chat_id)
send:message      -- 메시지 전송

// 서버 → 클라이언트
receive:message   -- 메시지 수신
read:message      -- 메시지 읽음 처리
```

### 알림
```
// 서버 → 클라이언트
notify:booking    -- 예약 신청/수락/거절 알림
notify:chat       -- 새 메시지 알림
notify:agreement  -- 합의 제안/수락/거절 알림
```

### 알림 분기
```
소켓 연결 중  → Socket.io로 실시간 알림
소켓 끊김     → FCM으로 푸시알림 전송
```

---

## 11. 주요 정책

### 채팅 시작 조건
1. 회원가입 완료
2. 이메일 인증 완료
3. 채팅 시작 시 여행 기본 정보 입력 필수 (여행 날짜, 인원, 요청사항)

### 채팅 제한
- 부킹 전: 텍스트 + 플랫폼 제공 템플릿만 가능 (이미지/링크 불가)
- 부킹 후: 텍스트 + 이미지 + 링크 전부 가능

### 중복 예약 정책
- 플랫폼이 중복 예약을 막지 않음
- 같은 날짜 confirmed 예약 건수를 가이드 페이지에 표시
- 가이드는 언제든 수락/거절 가능 (이유 불문)
- 예약 불이행 시 패널티 (평점 하락, 등급 강등)

### 포인트
- users 테이블에 잔액 관리
- 포인트 트랜잭션 테이블은 추후 추가 예정

---

## 12. 미결 사항

- 디자인 시스템 (브랜드 컬러, 컴포넌트 가이드)
- 등급별 노출/혜택 구체적 설계
- 포인트 트랜잭션 테이블 설계
- 초기 유입/마케팅 전략
- 글로벌 확장 시 Line, Facebook 로그인 추가
