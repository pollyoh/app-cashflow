# 💰 Cashflow App - 개발자 가이드

스마트 가계부 & 현금흐름 분석 애플리케이션

---

## 📋 목차

1. [프로젝트 개요](#프로젝트-개요)
2. [기술 스택](#기술-스택)
3. [프로젝트 구조](#프로젝트-구조)
4. [빠른 시작](#빠른-시작)
5. [Frontend 가이드](#frontend-가이드)
6. [Backend 가이드](#backend-가이드)
7. [Database 가이드](#database-가이드)
8. [API 레퍼런스](#api-레퍼런스)
9. [개발 워크플로우](#개발-워크플로우)
10. [문제 해결](#문제-해결)

---

## 프로젝트 개요

Cashflow App은 개인 재무 관리를 위한 풀스택 웹 애플리케이션입니다.

### 주요 기능

- 🔐 사용자 인증 (회원가입, 로그인, 세션 관리)
- 📊 거래 내역 관리 (수입/지출 기록)
- 📁 카테고리 및 태그 관리
- 📈 Sankey 차트를 통한 현금흐름 시각화
- 📱 반응형 디자인

---

## 기술 스택

### Frontend

| 기술 | 버전 | 용도 |
|------|------|------|
| React | 19.x | UI 라이브러리 |
| TypeScript | 5.8.x | 타입 안전성 |
| Vite | 6.x | 빌드 도구 |
| Tailwind CSS | 3.4.x | 스타일링 |
| React Router | 7.x | 라우팅 |
| D3.js / Recharts | 7.x / 3.x | 차트 시각화 |
| Lucide React | 0.5x | 아이콘 |

### Backend

| 기술 | 버전 | 용도 |
|------|------|------|
| Node.js | ≥20.0.0 | 런타임 |
| Express | 4.21.x | 웹 프레임워크 |
| TypeScript | 5.6.x | 타입 안전성 |
| Prisma | 6.x | ORM |
| Zod | 3.23.x | 요청 검증 |
| JWT | 9.x | 인증 토큰 |
| Bcrypt | 5.x | 비밀번호 해싱 |

### Database

| 기술 | 버전 | 용도 |
|------|------|------|
| PostgreSQL | 15 | 메인 데이터베이스 |
| Docker | - | 컨테이너화 |

---

## 프로젝트 구조

```
app_cashflow/
├── 📁 backend/                 # 백엔드 서버
│   ├── prisma/
│   │   └── schema.prisma       # 데이터베이스 스키마
│   ├── src/
│   │   ├── app.ts              # 앱 진입점
│   │   ├── config/             # 환경 설정
│   │   ├── modules/            # 기능별 모듈
│   │   │   ├── auth/           # 인증
│   │   │   ├── users/          # 사용자 관리
│   │   │   ├── categories/     # 카테고리
│   │   │   ├── tags/           # 태그
│   │   │   └── transactions/   # 거래
│   │   └── shared/             # 공통 유틸리티
│   └── tests/                  # 테스트
│
├── 📁 src/utils/               # 프론트엔드
│   ├── App.tsx                 # 메인 앱
│   ├── components/             # UI 컴포넌트
│   │   ├── FinancialInput.tsx
│   │   └── SankeyChart.tsx
│   ├── screens/                # 페이지
│   │   ├── DashboardScreen.tsx
│   │   ├── DataManagementScreen.tsx
│   │   └── LoginScreen.tsx
│   ├── types.ts                # 타입 정의
│   └── financeUtils.ts         # 유틸리티 함수
│
├── 📁 database/
│   ├── migrations/             # SQL 마이그레이션
│   └── seeds/                  # 시드 데이터
│
├── 📁 docker/
│   ├── docker-compose.yml      # Docker 구성
│   ├── Dockerfile.backend      # 백엔드 Dockerfile
│   └── postgres/
│       └── init.sql            # DB 초기화 스크립트
│
├── 📁 docs/                    # 문서
│   ├── agents/                 # Agent 설계 문서
│   └── features/               # 기능 문서
│
└── 📁 .claude/                 # AI Agent 설정
```

---

## 빠른 시작

### 사전 요구사항

- **Node.js** ≥ 20.0.0
- **Docker** & **Docker Compose**
- **npm** 또는 **yarn**

### 1단계: 저장소 클론

```bash
git clone <repository-url>
cd app_cashflow
```

### 2단계: 데이터베이스 시작

```bash
# Docker로 PostgreSQL 시작
cd docker
docker compose up -d postgres

# 상태 확인
docker ps
```

### 3단계: Backend 설정 및 실행

```bash
cd backend

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env

# 데이터베이스 스키마 적용
npx prisma db push

# Prisma Client 생성
npx prisma generate

# 개발 서버 시작
npm run dev
```

### 4단계: Frontend 설정 및 실행

```bash
cd src/utils

# 의존성 설치
npm install

# 개발 서버 시작
npm run dev
```

### 5단계: 접속 확인

| 서비스 | URL |
|--------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3000 |
| Health Check | http://localhost:3000/health |
| Prisma Studio | http://localhost:5555 (실행 시) |

---

## Frontend 가이드

### 개발 서버 실행

```bash
cd src/utils
npm run dev
```

### 빌드

```bash
npm run build
```

### 주요 컴포넌트

#### 페이지 (Screens)

| 컴포넌트 | 경로 | 설명 |
|---------|------|------|
| `LoginScreen` | `/login` | 로그인/회원가입 |
| `DashboardScreen` | `/dashboard` | 메인 대시보드 |
| `DataManagementScreen` | `/data` | 데이터 관리 |

#### UI 컴포넌트

| 컴포넌트 | 설명 |
|---------|------|
| `FinancialInput` | 거래 입력 폼 |
| `SankeyChart` | 현금흐름 Sankey 다이어그램 |

### 라우팅 구조

```tsx
<Routes>
  <Route path="/login" element={<LoginScreen />} />
  <Route path="/dashboard" element={<DashboardScreen />} />
  <Route path="/data" element={<DataManagementScreen />} />
  <Route path="*" element={<Navigate to="/dashboard" />} />
</Routes>
```

### 스타일링

- **Tailwind CSS** 사용
- 설정 파일: `tailwind.config.js`
- 전역 스타일: `index.css`

---

## Backend 가이드

### 개발 서버 실행

```bash
cd backend
npm run dev
```

### 사용 가능한 스크립트

| 스크립트 | 설명 |
|---------|------|
| `npm run dev` | 개발 서버 (hot reload) |
| `npm run build` | TypeScript 컴파일 |
| `npm start` | 프로덕션 서버 |
| `npm run lint` | ESLint 검사 |
| `npm run lint:fix` | ESLint 자동 수정 |
| `npm test` | 테스트 실행 |

### 환경 변수

`.env` 파일에서 설정:

```bash
# 서버
NODE_ENV=development
PORT=3000
API_PREFIX=/api/v1

# 데이터베이스
DATABASE_URL="postgresql://postgres:password@localhost:5432/cashflow_db?schema=public"

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_ACCESS_TOKEN_EXPIRES_IN=15m
JWT_REFRESH_TOKEN_EXPIRES_IN=7d

# 보안
BCRYPT_SALT_ROUNDS=12
CORS_ORIGIN=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_LOGIN_MAX_ATTEMPTS=5
```

### 모듈 구조

각 모듈은 다음 파일들로 구성됩니다:

```
modules/<module>/
├── <module>.controller.ts   # HTTP 요청 처리
├── <module>.service.ts      # 비즈니스 로직
├── <module>.routes.ts       # 라우트 정의
└── <module>.validation.ts   # Zod 스키마
```

### 미들웨어

| 미들웨어 | 파일 | 설명 |
|---------|------|------|
| Rate Limiter | `rate-limiter.ts` | API 요청 제한 |
| Request Logger | `request-logger.ts` | 요청 로깅 |
| Error Handler | `error-handler.ts` | 에러 처리 |
| Auth Middleware | `auth.middleware.ts` | JWT 검증 |

---

## Database 가이드

### Prisma 명령어

```bash
cd backend

# 스키마를 DB에 적용 (개발용)
npx prisma db push

# 마이그레이션 생성 및 적용
npx prisma migrate dev --name <migration-name>

# 프로덕션 마이그레이션
npx prisma migrate deploy

# Prisma Client 재생성
npx prisma generate

# 시드 데이터 삽입
npm run db:seed

# Prisma Studio (GUI)
npm run db:studio
```

### 데이터베이스 스키마

#### 주요 테이블

| 테이블 | 설명 |
|--------|------|
| `users` | 사용자 계정 |
| `user_sessions` | 활성 세션 (Refresh Token) |
| `password_reset_tokens` | 비밀번호 재설정 토큰 |
| `email_verification_tokens` | 이메일 인증 토큰 |
| `categories` | 수입/지출 카테고리 |
| `tags` | 거래 태그 |
| `transactions` | 거래 내역 |
| `audit_logs` | 감사 로그 |

#### 스키마 다이어그램

```
┌─────────────┐       ┌──────────────────┐
│   users     │───────│  user_sessions   │
└─────────────┘       └──────────────────┘
       │
       ├──────────────┬──────────────┬─────────────────┐
       │              │              │                 │
       ▼              ▼              ▼                 ▼
┌─────────────┐ ┌───────────┐ ┌─────────────┐ ┌──────────────┐
│ categories  │ │   tags    │ │transactions │ │  audit_logs  │
└─────────────┘ └───────────┘ └─────────────┘ └──────────────┘
```

### Docker PostgreSQL 관리

```bash
# 시작
docker compose -f docker/docker-compose.yml up -d postgres

# 중지
docker compose -f docker/docker-compose.yml stop postgres

# 로그 확인
docker logs cashflow-postgres

# psql 접속
docker exec -it cashflow-postgres psql -U postgres -d cashflow_db

# 데이터 초기화 (주의!)
docker compose -f docker/docker-compose.yml down -v
docker compose -f docker/docker-compose.yml up -d postgres
```

### 자주 사용하는 SQL

```sql
-- 모든 테이블 확인
\dt

-- 사용자 목록
SELECT id, email, status, created_at FROM users;

-- 활성 세션
SELECT u.email, s.created_at, s.expires_at 
FROM user_sessions s 
JOIN users u ON s.user_id = u.id 
WHERE s.revoked_at IS NULL;

-- 최근 감사 로그
SELECT action, created_at, ip_address 
FROM audit_logs 
ORDER BY created_at DESC 
LIMIT 10;
```

---

## API 레퍼런스

### Base URL

```
http://localhost:3000/api/v1
```

### 인증 (Auth)

| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/auth/register` | 회원가입 |
| POST | `/auth/login` | 로그인 |
| POST | `/auth/logout` | 로그아웃 |
| POST | `/auth/refresh` | 토큰 갱신 |

### 사용자 (Users)

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/users/me` | 내 정보 조회 |
| PATCH | `/users/me` | 내 정보 수정 |
| DELETE | `/users/me` | 계정 삭제 |

### 카테고리 (Categories)

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/categories` | 카테고리 목록 |
| POST | `/categories` | 카테고리 생성 |
| PATCH | `/categories/:id` | 카테고리 수정 |
| DELETE | `/categories/:id` | 카테고리 삭제 |

### 태그 (Tags)

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/tags` | 태그 목록 |
| POST | `/tags` | 태그 생성 |
| PATCH | `/tags/:id` | 태그 수정 |
| DELETE | `/tags/:id` | 태그 삭제 |

### 거래 (Transactions)

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/transactions` | 거래 목록 |
| POST | `/transactions` | 거래 생성 |
| GET | `/transactions/:id` | 거래 상세 |
| PATCH | `/transactions/:id` | 거래 수정 |
| DELETE | `/transactions/:id` | 거래 삭제 |

### Health Check

```bash
curl http://localhost:3000/health
```

응답:
```json
{
  "status": "ok",
  "timestamp": "2026-01-31T10:00:00.000Z",
  "environment": "development"
}
```

---

## 개발 워크플로우

### 1. 새 기능 개발

```bash
# 1. 최신 코드 가져오기
git pull origin main

# 2. 피처 브랜치 생성
git checkout -b feature/<feature-name>

# 3. 개발 서버 시작
cd docker && docker compose up -d postgres
cd ../backend && npm run dev   # 터미널 1
cd ../src/utils && npm run dev # 터미널 2

# 4. 개발 후 커밋
git add .
git commit -m "feat: <description>"

# 5. PR 생성
git push origin feature/<feature-name>
```

### 2. 데이터베이스 스키마 변경

```bash
# 1. schema.prisma 수정

# 2. 마이그레이션 생성
npx prisma migrate dev --name <migration-name>

# 3. Client 재생성 (자동)
# 또는 수동: npx prisma generate
```

### 3. 새 API 엔드포인트 추가

1. `backend/src/modules/<module>/` 에 파일 생성
2. `<module>.routes.ts` 에 라우트 추가
3. `app.ts` 에 라우터 등록
4. 테스트 작성

---

## 문제 해결

### 자주 발생하는 문제

#### 1. Database 연결 실패

```
Error: Can't reach database server at `localhost:5432`
```

**해결:**
```bash
# PostgreSQL 컨테이너 확인
docker ps | grep postgres

# 없으면 시작
docker compose -f docker/docker-compose.yml up -d postgres

# 5초 대기 후 연결
sleep 5
npx prisma db push
```

#### 2. Prisma Client 오류

```
Error: @prisma/client did not initialize yet
```

**해결:**
```bash
npx prisma generate
```

#### 3. Port 충돌

```
Error: listen EADDRINUSE: address already in use :::3000
```

**해결:**
```bash
# 포트 사용 프로세스 확인
lsof -i :3000

# 프로세스 종료
kill -9 <PID>
```

#### 4. 환경 변수 미설정

```
Error: Environment variable not found: DATABASE_URL
```

**해결:**
```bash
cd backend
cp .env.example .env
# .env 파일 값 확인
```

### 로그 확인

```bash
# Backend 로그
npm run dev  # 콘솔에서 확인

# PostgreSQL 로그
docker logs -f cashflow-postgres

# Prisma 디버그
DEBUG="prisma:*" npm run dev
```

### 데이터베이스 초기화

```bash
# 주의: 모든 데이터가 삭제됩니다!
docker compose -f docker/docker-compose.yml down -v
docker compose -f docker/docker-compose.yml up -d postgres
cd backend
npx prisma db push
```

---

## 추가 리소스

- [Prisma 문서](https://www.prisma.io/docs)
- [Express 문서](https://expressjs.com/)
- [React 문서](https://react.dev/)
- [Tailwind CSS 문서](https://tailwindcss.com/docs)
- [Vite 문서](https://vite.dev/guide/)

---

## 연락처

문제가 있거나 질문이 있으면 이슈를 생성해주세요.
