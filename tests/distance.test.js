/**
 * tests/distance.test.js
 * 
 * PRD.md 및 AGENTS.md의 경계값 검증 기준을 확인하는 단위 테스트 코드입니다.
 * Node.js 내장 test runner (node --test)를 사용하여 동작합니다.
 */

const test = require('node:test');
const assert = require('node:assert');
const { calculateEvaluation, metersToKilometers } = require('../server/services/distance');

test('metersToKilometers 변환 단위 테스트', (t) => {
    assert.strictEqual(metersToKilometers(0), 0);
    assert.strictEqual(metersToKilometers(1000), 1);
    assert.strictEqual(metersToKilometers(9990), 9.99);
    assert.strictEqual(metersToKilometers(10000), 10);
    assert.strictEqual(metersToKilometers(20000), 20);
    assert.strictEqual(metersToKilometers(30000), 30);
});

test('PRD/AGENTS.md 거리별 평가 경계값 테스트 (>= 규칙 검증)', (t) => {
    // 0km ~ 9.99km (미터 단위: 0m ~ 9,990m) -> 기준 미달
    assert.strictEqual(calculateEvaluation(0), '기준 미달', '0km는 기준 미달이어야 합니다.');
    assert.strictEqual(calculateEvaluation(1000), '기준 미달', '1km는 기준 미달이어야 합니다.');
    assert.strictEqual(calculateEvaluation(9990), '기준 미달', '9.99km는 기준 미달이어야 합니다.');

    // 10km ~ 19.99km (미터 단위: 10,000m ~ 19,990m) -> 보통
    assert.strictEqual(calculateEvaluation(10000), '보통', '10km(10,000m)는 보통이어야 합니다.');
    assert.strictEqual(calculateEvaluation(10010), '보통', '10.01km는 보통이어야 합니다.');
    assert.strictEqual(calculateEvaluation(19990), '보통', '19.99km는 보통이어야 합니다.');

    // 20km ~ 29.99km (미터 단위: 20,000m ~ 29,990m) -> 우수
    assert.strictEqual(calculateEvaluation(20000), '우수', '20km(20,000m)는 우수이어야 합니다.');
    assert.strictEqual(calculateEvaluation(20010), '우수', '20.01km는 우수이어야 합니다.');
    assert.strictEqual(calculateEvaluation(29990), '우수', '29.99km는 우수이어야 합니다.');

    // 30km 이상 (미터 단위: 30,000m 이상) -> 최우수
    assert.strictEqual(calculateEvaluation(30000), '최우수', '30km(30,000m)는 최우수이어야 합니다.');
    assert.strictEqual(calculateEvaluation(30010), '최우수', '30.01km는 최우수이어야 합니다.');
    assert.strictEqual(calculateEvaluation(50000), '최우수', '50km는 최우수이어야 합니다.');
});

test('예외 및 유효하지 않은 값 처리 테스트', (t) => {
    assert.strictEqual(calculateEvaluation(-500), '기준 미달', '음수 값은 기준 미달로 처리되어야 합니다.');
    assert.strictEqual(calculateEvaluation(null), '기준 미달', 'null 값은 기준 미달로 처리되어야 합니다.');
    assert.strictEqual(calculateEvaluation(undefined), '기준 미달', 'undefined 값은 기준 미달로 처리되어야 합니다.');
    assert.strictEqual(calculateEvaluation('invalid'), '기준 미달', '문자열 입력은 기준 미달로 처리되어야 합니다.');
});
