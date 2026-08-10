/**
 * server/routes/records.js
 * 
 * 걷기 측정 기록 저장을 위한 라우터 API 모듈입니다.
 * POST /api/records 요청을 받아 입력값을 검증하고, evaluation을 계산하여 Supabase에 저장합니다.
 */

const express = require('express');
const router = express.Router();
const { calculateEvaluation } = require('../services/distance');
const supabase = require('../services/supabase');

// 기록 저장 API: POST /api/records
router.post('/records', async (req, res) => {
    try {
        const { distanceMeters, startedAt, endedAt } = req.body;

        // 1. 입력값 검증 (Strict Validation)
        if (distanceMeters === undefined || distanceMeters === null) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_INPUT',
                    message: '거리(distanceMeters) 정보가 누락되었습니다.'
                }
            });
        }

        const meters = Number(distanceMeters);
        if (isNaN(meters) || meters < 0) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_INPUT',
                    message: '거리값은 0 이상의 숫자이어야 합니다.'
                }
            });
        }

        // 2. 등급 평가 계산 (서버 로직 활용)
        const evaluation = calculateEvaluation(meters);

        // 3. 시작 및 종료 시각 검증 및 기본값 설정
        const recordData = {
            distance_meters: meters,
            evaluation: evaluation,
            started_at: startedAt ? new Date(startedAt).toISOString() : new Date().toISOString(),
            ended_at: endedAt ? new Date(endedAt).toISOString() : new Date().toISOString()
        };

        // 4. Supabase DB 저장 (Supabase 연결이 설정되어 있는 경우)
        if (supabase) {
            const { data, error } = await supabase
                .from('walking_records')
                .insert([recordData])
                .select();

            if (error) {
                console.error('[Supabase 저장 오류]', error);
                return res.status(500).json({
                    success: false,
                    error: {
                        code: 'DB_ERROR',
                        message: '기록을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.'
                    }
                });
            }

            return res.status(200).json({
                success: true,
                data: {
                    id: data[0]?.id,
                    distanceMeters: meters,
                    evaluation: evaluation,
                    startedAt: recordData.started_at,
                    endedAt: recordData.ended_at
                }
            });
        }

        // Supabase 연동 전 또는 환경변수미설정 시 성공 임시 응답
        return res.status(200).json({
            success: true,
            data: {
                distanceMeters: meters,
                evaluation: evaluation,
                startedAt: recordData.started_at,
                endedAt: recordData.ended_at,
                note: 'Supabase 미연동 환경 (테스트 응답)'
            }
        });

    } catch (err) {
        console.error('[서버 내부 오류]', err);
        return res.status(500).json({
            success: false,
            error: {
                code: 'SERVER_ERROR',
                message: '서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'
            }
        });
    }
});

module.exports = router;
