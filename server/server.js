/**
 * server/server.js
 * 
 * Node.js Express 백엔드 서버 진입점입니다.
 * 정적 파일(public/) 제공 및 API 라우트(/api) 연결을 처리합니다.
 */

require('dotenv').config();
const express = require('express');
const path = require('path');
const recordsRouter = require('./routes/records');

const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어 설정
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 정적 파일 제공 (public/ 폴더)
app.use(express.static(path.join(__dirname, '../public')));

// API 라우트 등록
app.use('/api', recordsRouter);

// 기본 메인 페이지 (index.html) 서빙
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// 서버 시작
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`=================================`);
        console.log(`🚶 걷기운동량표시 서버 실행 중: http://localhost:${PORT}`);
        console.log(`=================================`);
    });
}

module.exports = app;
