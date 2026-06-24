const http = require('http');
const fs = require('fs');
const path = require('path');
const { Parser } = require('json2csv');

// 로그 저장 경로
const logsDir = path.join(__dirname, 'logs');
const csvDir = path.join(__dirname, 'csv');

// 디렉토리 생성
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}
if (!fs.existsSync(csvDir)) {
    fs.mkdirSync(csvDir, { recursive: true });
}

// 상품 데이터
const popularProducts = [
    { id: 1, name: '오트밀 쿠키', price: 8500, purchases: 2450 },
    { id: 2, name: '통곡물 크래커', price: 7200, purchases: 1890 },
    { id: 3, name: '견과류 믹스', price: 9800, purchases: 3120 },
    { id: 4, name: '치아씨드 에너지볼', price: 6500, purchases: 1540 },
    { id: 5, name: '검은콩 칩스', price: 5900, purchases: 987 },
    { id: 6, name: '캐슈넛 프라이', price: 8900, purchases: 2100 }
];

const newProducts = [
    { id: 7, name: '구기자 그래놀라', price: 7500 },
    { id: 8, name: '아몬드 버터 스낵', price: 8200 },
    { id: 9, name: '퀴노아 칩스', price: 6800 },
    { id: 10, name: '고구마 칩', price: 5900 },
    { id: 11, name: '해바라기씨 스낵', price: 4500 },
    { id: 12, name: '자작나무 수액 캔디', price: 3900 },
    { id: 13, name: '흑임자 다이어트쿠키', price: 7200 },
    { id: 14, name: '여주칩', price: 6500 }
];

// 상세 로깅 함수
function logAPIRequest(endpoint, method, status, dataCount, timestamp) {
    const logEntry = {
        timestamp: timestamp,
        endpoint: endpoint,
        method: method,
        status: status,
        dataCount: dataCount,
        success: status >= 200 && status < 300,
        message: `${method} ${endpoint} - Status: ${status} - Data Count: ${dataCount}`
    };

    // 콘솔에 출력
    console.log(`[${timestamp.toISOString()}] ${logEntry.message}`);

    // 로그 파일에 저장
    const logFilePath = path.join(logsDir, `api-logs-${new Date().toISOString().split('T')[0]}.log`);
    fs.appendFileSync(logFilePath, JSON.stringify(logEntry) + '\n');

    // 로그 데이터를 메모리에 저장 (CSV 변환용)
    if (!global.logData) {
        global.logData = [];
    }
    global.logData.push(logEntry);

    return logEntry;
}

// 데이터 검증 함수
function validateData(products, type) {
    const issues = [];
    
    products.forEach((product, index) => {
        if (!product.id) issues.push(`${type}[${index}]: id 누락`);
        if (!product.name) issues.push(`${type}[${index}]: name 누락`);
        if (!product.price) issues.push(`${type}[${index}]: price 누락`);
        if (type === 'popularProducts' && !product.purchases) {
            issues.push(`${type}[${index}]: purchases 누락`);
        }
    });

    return issues;
}

// HTTP 서버 생성
const server = http.createServer((req, res) => {
    // CORS 설정
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    const timestamp = new Date();

    // 라우트: 인기 상품 조회
    if (req.url === '/api/popular-products' && req.method === 'GET') {
        console.log('\n=== API 요청 시작 ===');
        console.log(`엔드포인트: /api/popular-products`);
        console.log(`메서드: GET`);
        console.log(`요청 시간: ${timestamp.toISOString()}`);

        // 데이터 검증
        const validationIssues = validateData(popularProducts, 'popularProducts');
        
        // 로깅
        const response = {
            success: true,
            status: 200,
            timestamp: timestamp.toISOString(),
            data: popularProducts,
            metadata: {
                totalCount: popularProducts.length,
                description: '인기 있는 과자 목록'
            },
            validation: {
                passed: validationIssues.length === 0,
                issues: validationIssues,
                issueCount: validationIssues.length
            }
        };

        logAPIRequest('/api/popular-products', 'GET', 200, popularProducts.length, timestamp);
        console.log(`응답 상태: 200 OK`);
        console.log(`응답 데이터 개수: ${popularProducts.length}개`);
        console.log(`데이터 검증: ${validationIssues.length === 0 ? '✓ 완료' : '✗ 오류 감지'}`);
        if (validationIssues.length > 0) {
            console.log(`검증 문제: ${validationIssues.join(', ')}`);
        }
        console.log('=== API 요청 완료 ===\n');

        res.writeHead(200);
        res.end(JSON.stringify(response, null, 2));
        return;
    }

    // 라우트: 신상 상품 조회
    if (req.url === '/api/new-products' && req.method === 'GET') {
        console.log('\n=== API 요청 시작 ===');
        console.log(`엔드포인트: /api/new-products`);
        console.log(`메서드: GET`);
        console.log(`요청 시간: ${timestamp.toISOString()}`);

        // 데이터 검증
        const validationIssues = validateData(newProducts, 'newProducts');
        
        // 로깅
        const response = {
            success: true,
            status: 200,
            timestamp: timestamp.toISOString(),
            data: newProducts,
            metadata: {
                totalCount: newProducts.length,
                description: '새로운 과자 목록'
            },
            validation: {
                passed: validationIssues.length === 0,
                issues: validationIssues,
                issueCount: validationIssues.length
            }
        };

        logAPIRequest('/api/new-products', 'GET', 200, newProducts.length, timestamp);
        console.log(`응답 상태: 200 OK`);
        console.log(`응답 데이터 개수: ${newProducts.length}개`);
        console.log(`데이터 검증: ${validationIssues.length === 0 ? '✓ 완료' : '✗ 오류 감지'}`);
        if (validationIssues.length > 0) {
            console.log(`검증 문제: ${validationIssues.join(', ')}`);
        }
        console.log('=== API 요청 완료 ===\n');

        res.writeHead(200);
        res.end(JSON.stringify(response, null, 2));
        return;
    }

    // 라우트: 로그 다운로드 (CSV)
    if (req.url === '/api/export-logs' && req.method === 'GET') {
        console.log('\n=== CSV 내보내기 시작 ===');
        
        if (!global.logData || global.logData.length === 0) {
            const response = {
                success: false,
                message: '저장된 로그 데이터가 없습니다.',
                path: csvDir
            };
            logAPIRequest('/api/export-logs', 'GET', 400, 0, timestamp);
            console.log('로그 데이터 없음');
            console.log('=== CSV 내보내기 실패 ===\n');
            
            res.writeHead(400);
            res.end(JSON.stringify(response, null, 2));
            return;
        }

        try {
            // CSV 변환
            const csv = new Parser().parse(global.logData);
            const csvFileName = `logs-${new Date().toISOString().replace(/[:.]/g, '-')}.csv`;
            const csvFilePath = path.join(csvDir, csvFileName);
            
            // CSV 파일 저장
            fs.writeFileSync(csvFilePath, csv);
            
            logAPIRequest('/api/export-logs', 'GET', 200, global.logData.length, timestamp);
            console.log(`CSV 파일 저장 완료`);
            console.log(`저장 경로: ${csvFilePath}`);
            console.log(`파일명: ${csvFileName}`);
            console.log(`로그 레코드 수: ${global.logData.length}개`);
            console.log('=== CSV 내보내기 완료 ===\n');

            const response = {
                success: true,
                message: 'CSV 파일이 생성되었습니다.',
                file: csvFileName,
                path: csvFilePath,
                recordCount: global.logData.length,
                timestamp: timestamp.toISOString()
            };

            res.writeHead(200, { 'Content-Disposition': `attachment; filename=${csvFileName}` });
            res.end(csv);
            return;
        } catch (error) {
            logAPIRequest('/api/export-logs', 'GET', 500, 0, timestamp);
            console.log(`CSV 생성 오류: ${error.message}`);
            console.log('=== CSV 내보내기 실패 ===\n');

            const response = {
                success: false,
                message: 'CSV 파일 생성 중 오류가 발생했습니다.',
                error: error.message
            };
            res.writeHead(500);
            res.end(JSON.stringify(response, null, 2));
            return;
        }
    }

    // 라우트: 로그 조회
    if (req.url === '/api/logs' && req.method === 'GET') {
        const response = {
            success: true,
            timestamp: timestamp.toISOString(),
            logs: global.logData || [],
            logCount: global.logData ? global.logData.length : 0,
            logPath: logsDir,
            csvPath: csvDir
        };

        logAPIRequest('/api/logs', 'GET', 200, global.logData ? global.logData.length : 0, timestamp);
        res.writeHead(200);
        res.end(JSON.stringify(response, null, 2));
        return;
    }

    // 정적 파일 제공
    if (req.url === '/' || req.url === '/index.html') {
        fs.readFile(path.join(__dirname, 'index.html'), 'utf8', (err, data) => {
            if (err) {
                res.writeHead(404);
                res.end('파일을 찾을 수 없습니다.');
                return;
            }
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(data);
        });
        return;
    }

    // 404 처리
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Not Found' }));
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`\n========================================`);
    console.log(`서버 시작: http://localhost:${PORT}`);
    console.log(`로그 저장 위치: ${logsDir}`);
    console.log(`CSV 저장 위치: ${csvDir}`);
    console.log(`========================================\n`);
});
