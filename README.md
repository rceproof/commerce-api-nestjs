# Commerce API (NestJS)

Express로 만든 [commerce-api](https://github.com/rceproof/commerce-api)를 NestJS로 다시 만들고, 실제 쇼핑몰처럼 기능을 넓혀가는 커머스 백엔드입니다.

> 현재 **개발 초기 단계**입니다. 완성된 기능과 배포된 서버는 [Express 버전](https://github.com/rceproof/commerce-api)에서 볼 수 있습니다.

## 진행 상황

**기존 기능 옮기기**

- [x] 프로젝트 생성
- [x] 회원가입 · 로그인 · 내 정보
- [x] 상품 목록 · 상세 조회
- [x] 주문
- [x] 결제 (토스페이먼츠)
- [x] 포인트
- [ ] 파일 업로드

**새 기능 추가**

- [x] 장바구니
- [x] 상품 검색 · 페이지 나누기

## 기술 스택

| 분야         | 사용 기술       |
| ------------ | --------------- |
| 언어         | TypeScript      |
| 프레임워크   | NestJS 12       |
| 데이터베이스 | PostgreSQL (pg) |
| 인증         | JWT, bcrypt     |
| 테스트       | Jest, Supertest |

## 실행 방법

```bash
npm install             # 의존성 설치
createdb commerce_nest  # DB 만들기 (PostgreSQL 필요)
cp .env.example .env    # 복사한 뒤 DB 정보, JWT_SECRET, TOSS_SECRET_KEY 채우기
npm run migrate:up      # 테이블 만들기
npm run start:dev       # 개발 실행 (코드를 고치면 자동으로 다시 시작)
```

실행 후 http://localhost:3000 접속
