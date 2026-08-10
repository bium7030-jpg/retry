/**
 * public/js/app.js
 * 
 * 프론트엔드 핵심 클라이언트 애플리케이션 모듈입니다.
 * - HTML5 Geolocation API를 사용하여 실시간 좌표를 추적합니다.
 * - Haversine 공식을 사용해 두 위도/경도 사이의 이동 거리(m)를 계산하고 누적합니다.
 * - AGENTS.md 및 PRD.md에 정의된 기준 (10km, 20km, 30km)에 맞춰 UI를 갱신합니다.
 * - 측정 중지 시 백엔드 API (/api/records)에 데이터를 전송하여 데이터베이스에 저장합니다.
 */

// 애플리케이션 상태 관리 변수
let state = {
    isTracking: false,
    watchId: null,
    totalDistanceMeters: 0,
    lastPosition: null,
    startedAt: null,
    endedAt: null
};

// DOM 요소 획득
const btnStart = document.getElementById('btnStart');
const btnStop = document.getElementById('btnStop');
const distanceKmEl = document.getElementById('distanceKm');
const distanceMetersEl = document.getElementById('distanceMeters');
const evalBadgeEl = document.getElementById('evalBadge');
const trackingStatusEl = document.getElementById('trackingStatus');
const messageBoxEl = document.getElementById('messageBox');

/**
 * 하버사인(Haversine) 공식: 두 GPS 위도/경도 좌표 간 거리(미터) 계산
 */
function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000; // 지구 반지름 (미터 단위)
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

/**
 * 누적 거리(m)를 기준으로 평가 결과를 계산하는 함수 (클라이언트 갱신용)
 */
function getEvaluation(meters) {
    const km = meters / 1000;
    if (km >= 30) return '최우수';
    if (km >= 20) return '우수';
    if (km >= 10) return '보통';
    return '기준 미달';
}

/**
 * UI 갱신 함수 (거리, 평가 배지, 상태 표시)
 */
function updateUI() {
    const km = state.totalDistanceMeters / 1000;
    
    // 1. 거리 표시 (소수점 2자리)
    distanceKmEl.textContent = km.toFixed(2);
    distanceMetersEl.textContent = Math.round(state.totalDistanceMeters).toLocaleString();

    // 2. 평가 표시
    const evalResult = getEvaluation(state.totalDistanceMeters);
    evalBadgeEl.textContent = evalResult;

    // 평가 배지 클래스 변경
    evalBadgeEl.className = 'eval-badge';
    if (evalResult === '최우수') {
        evalBadgeEl.classList.add('eval-best');
    } else if (evalResult === '우수') {
        evalBadgeEl.classList.add('eval-good');
    } else if (evalResult === '보통') {
        evalBadgeEl.classList.add('eval-normal');
    } else {
        evalBadgeEl.classList.add('eval-none');
    }

    // 3. 버튼 및 상태 갱신
    if (state.isTracking) {
        btnStart.disabled = true;
        btnStop.disabled = false;
        trackingStatusEl.textContent = '🟢 측정 중';
        trackingStatusEl.className = 'status-badge status-active';
    } else {
        btnStart.disabled = false;
        btnStop.disabled = true;
        trackingStatusEl.textContent = '⚪ 측정 대기';
        trackingStatusEl.className = 'status-badge status-idle';
    }
}

/**
 * 사용자 메시지 표시 함수
 */
function showMessage(msg, type = 'info') {
    messageBoxEl.style.display = 'block';
    messageBoxEl.textContent = msg;
    messageBoxEl.className = `message-box ${type === 'error' ? 'msg-error' : 'msg-info'}`;
}

/**
 * 메시지 숨기기
 */
function hideMessage() {
    messageBoxEl.style.display = 'none';
}

/**
 * 위치 변경 콜백 함수
 */
function handlePositionSuccess(position) {
    hideMessage();
    const { latitude, longitude, accuracy } = position.coords;

    // GPS 정확도가 지나치게 떨어지는 경우 (예: 50m 초과) 경고 후 스킵 검토
    if (accuracy > 100) {
        console.warn(`[GPS 정확도 낮음] ${accuracy}m - 유효한 거리 계산에서 제외될 수 있습니다.`);
    }

    if (state.lastPosition) {
        const deltaMeters = calculateHaversineDistance(
            state.lastPosition.latitude,
            state.lastPosition.longitude,
            latitude,
            longitude
        );

        // 비정상적인 순간 이동(예: 한번에 500m 이상 튀는 이상치) 방지
        if (deltaMeters < 500) {
            state.totalDistanceMeters += deltaMeters;
        } else {
            console.warn(`[GPS 이상값 감지] ${deltaMeters}m 이동 - 스킵됨.`);
        }
    }

    // 현재 위치를 이전 위치로 업데이트
    state.lastPosition = { latitude, longitude };
    updateUI();
}

/**
 * 위치 오류 콜백 함수
 */
function handlePositionError(error) {
    let errorMsg = '위치 정보를 가져오는 중 오류가 발생했습니다.';

    switch (error.code) {
        case error.PERMISSION_DENIED:
            errorMsg = '위치 정보 접근 권한이 거부되었습니다. 브라우저 설정에서 위치 권한을 허용해 주세요.';
            break;
        case error.POSITION_UNAVAILABLE:
            errorMsg = '현재 위치 정보를 사용할 수 없습니다. GPS 신호를 확인해 주세요.';
            break;
        case error.TIMEOUT:
            errorMsg = '위치 정보를 가져오는 시간이 초과되었습니다. 다시 시도해 주세요.';
            break;
    }

    showMessage(errorMsg, 'error');
    stopTracking(false);
}

/**
 * 측정 시작
 */
function startTracking() {
    if (state.isTracking) return;

    if (!('geolocation' in navigator)) {
        showMessage('사용 중인 브라우저가 위치정보(Geolocation)를 지원하지 않습니다.', 'error');
        return;
    }

    // 상태 초기화
    state.isTracking = true;
    state.totalDistanceMeters = 0;
    state.lastPosition = null;
    state.startedAt = new Date().toISOString();
    state.endedAt = null;

    hideMessage();
    updateUI();

    // Geolocation 위치 추적 시작
    state.watchId = navigator.geolocation.watchPosition(
        handlePositionSuccess,
        handlePositionError,
        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }
    );
}

/**
 * 측정 중지 및 서버 저장
 */
async function stopTracking(saveRecord = true) {
    if (!state.isTracking) return;

    // 위치 추적 중단
    if (state.watchId !== null) {
        navigator.geolocation.clearWatch(state.watchId);
        state.watchId = null;
    }

    state.isTracking = false;
    state.endedAt = new Date().toISOString();
    updateUI();

    // 서버 저장 요청
    if (saveRecord && state.totalDistanceMeters >= 0) {
        try {
            showMessage('측정 결과를 서버에 저장하는 중입니다...', 'info');
            const response = await fetch('/api/records', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    distanceMeters: state.totalDistanceMeters,
                    startedAt: state.startedAt,
                    endedAt: state.endedAt
                })
            });

            const result = await response.json();

            if (result.success) {
                showMessage(`측정이 완료되었습니다! (최종 이동 거리: ${(state.totalDistanceMeters / 1000).toFixed(2)}km, 평가: ${getEvaluation(state.totalDistanceMeters)})`, 'info');
            } else {
                showMessage(`저장 실패: ${result.error?.message || '알 수 없는 오류'}`, 'error');
            }
        } catch (err) {
            console.error('[기록 저장 요청 오류]', err);
            showMessage('서버 통신 오류로 인해 저장하지 못했습니다.', 'error');
        }
    }
}

// 이벤트 리스너 바인딩
btnStart.addEventListener('click', startTracking);
btnStop.addEventListener('click', () => stopTracking(true));

// 초기 화면 UI 렌더링
updateUI();
