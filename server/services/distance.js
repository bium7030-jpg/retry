/**
 * server/services/distance.js
 * 
 * 걷기 거리 계산 및 등급 평가 로직 모듈입니다.
 * AGENTS.md 및 PRD.md의 핵심 규칙을 준수합니다.
 * 
 * [평가 기준]
 * - 10km 미만 (0m ~ 9,999.99m): "기준 미달"
 * - 10km 이상 ~ 20km 미만 (10,000m ~ 19,999.99m): "보통"
 * - 20km 이상 ~ 30km 미만 (20,000m ~ 29,999.99m): "우수"
 * - 30km 이상 (30,000m 이상): "최우수"
 */

// 미터(m) 단위를 킬로미터(km)로 변환하는 함수
function metersToKilometers(meters) {
    if (typeof meters !== 'number' || isNaN(meters) || meters < 0) {
        return 0;
    }
    return meters / 1000;
}

// 누적 거리(미터)를 입력받아 평가 등급을 반환하는 함수
function calculateEvaluation(meters) {
    // 음수이거나 숫자가 아닌 경우 기본값 처리
    if (typeof meters !== 'number' || isNaN(meters) || meters < 0) {
        return '기준 미달';
    }

    const km = metersToKilometers(meters);

    // 경계값 처리: >= 기준 적용
    if (km >= 30) {
        return '최우수';
    } else if (km >= 20) {
        return '우수';
    } else if (km >= 10) {
        return '보통';
    } else {
        return '기준 미달';
    }
}

module.exports = {
    metersToKilometers,
    calculateEvaluation
};
