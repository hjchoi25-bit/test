# 헬시 스낵 - 다이어트 간식 판매 홈페이지

## 프로젝트 설명
20~50대 여성을 위한 프리미엄 다이어트 간식 판매 홈페이지입니다.

## 기능
- 📊 인기 & 추천 상품 자동 카루셀 (4초마다 자동 슬라이드)
- 🆕 신상 상품 리스트
- 📝 상세한 API 로깅 시스템
- ✅ 데이터 검증 (누락된 값 확인)
- 💾 CSV 내보내기

## 설치 및 실행

### 1. Node.js 확인
```bash
node --version
```

### 2. 의존성 설치
```bash
npm install
```

### 3. 서버 실행
```bash
npm start
```
또는
```bash
node server.js
```

### 4. 브라우저에서 열기
```
http://localhost:3000
```

## 로깅 상세 정보

### 콘솔 로그 (F12 개발자 도구 → Console)
- **API 요청 시작**: 엔드포인트, 메서드, 요청 시간
- **응답 상태**: HTTP 상태 코드 (200, 400, 500 등)
- **응답 데이터**: 데이터 개수 (예: 6개, 8개)
- **데이터 검증**: 누락된 필드 여부 확인
- **저장 위치**: 로그와 CSV 저장 경로

### 파일 로그
- **위치**: `./logs/api-logs-YYYY-MM-DD.log`
- **형식**: JSON 형식 각 요청 기록
- **내용**: 타임스탬프, 엔드포인트, 메서드, 상태, 데이터 개수

### CSV 내보내기
- **위치**: `./csv/logs-YYYY-MM-DDTHH-MM-SS-msZ.csv`
- **포함 내용**: 모든 API 요청 로그를 테이블 형식으로 저장

## 데이터 검증 항목
- ✓ id: 상품 고유 ID
- ✓ name: 상품 이름
- ✓ price: 상품 가격
- ✓ purchases: 구매 횟수 (인기 상품만)

## API 엔드포인트

### 1. 인기 상품 조회
```
GET http://localhost:3000/api/popular-products
```

응답 예시:
```json
{
  "success": true,
  "status": 200,
  "timestamp": "2024-06-24T10:30:00.000Z",
  "data": [
    {
      "id": 1,
      "name": "오트밀 쿠키",
      "price": 8500,
      "purchases": 2450
    }
  ],
  "metadata": {
    "totalCount": 6,
    "description": "인기 있는 과자 목록"
  },
  "validation": {
    "passed": true,
    "issues": [],
    "issueCount": 0
  }
}
```

### 2. 신상 상품 조회
```
GET http://localhost:3000/api/new-products
```

### 3. 로그 조회
```
GET http://localhost:3000/api/logs
```

### 4. CSV 내보내기
```
GET http://localhost:3000/api/export-logs
```

## 디렉토리 구조
```
260624/
├── index.html          # 홈페이지
├── server.js           # Node.js 서버
├── package.json        # 의존성 설정
├── README.md           # 이 파일
├── logs/               # API 요청 로그 파일
└── csv/                # CSV 내보내기 파일
```

## 로그 확인 방법

### 1. 브라우저 콘솔에서 (권장)
1. 브라우저에서 `http://localhost:3000` 접속
2. F12 키 누르기 (또는 우클릭 → 검사)
3. Console 탭에서 실시간 로그 확인

### 2. 파일에서
- `logs` 폴더의 `.log` 파일 확인
- 각 로그는 JSON 형식으로 저장

### 3. CSV로 내보내기
- 브라우저 콘솔에서 수동으로 호출:
```javascript
fetch('http://localhost:3000/api/export-logs')
  .then(r => r.text())
  .then(csv => console.log(csv));
```

## 주요 로깅 항목

| 항목 | 설명 | 예시 |
|------|------|------|
| API 요청 | 어떤 엔드포인트로 요청했는지 | `/api/popular-products` |
| 메서드 | HTTP 메서드 | GET, POST |
| 응답 상태 | HTTP 상태 코드 | 200, 400, 500 |
| 데이터 개수 | 응답 받은 데이터 개수 | 6, 8 |
| 데이터 검증 | 누락된 필드 여부 | ✓ 통과 / ✗ 실패 |
| 저장 경로 | CSV 저장 위치 | `./csv/logs-...csv` |

## 트러블슈팅

### 포트 3000이 이미 사용 중일 경우
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID [PID] /F
```

### json2csv 설치 오류
```bash
npm install --save json2csv
```

### API가 응답하지 않을 경우
1. 서버가 실행 중인지 확인 (터미널에서 `npm start`)
2. `http://localhost:3000` 브라우저에서 직접 접속 확인
3. 방화벽 설정 확인

## 라이선스
MIT
