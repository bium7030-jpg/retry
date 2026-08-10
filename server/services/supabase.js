/**
 * server/services/supabase.js
 * 
 * Supabase DB 클라이언트 연결 설정 모듈입니다.
 * 보안 원칙에 따라 Supabase URL과 키는 서버 환경변수에서만 읽어옵니다.
 */

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

let supabase = null;

// 환경변수가 제대로 설정되어 있는 경우에만 Supabase 클라이언트를 초기화합니다.
if (supabaseUrl && supabaseAnonKey && supabaseUrl !== 'https://your-supabase-project-url.supabase.co') {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
} else {
    console.warn('[경고] Supabase 환경변수가 설정되지 않았거나 기본값입니다. DB 저장 기능이 비활성화 상태로 동작할 수 있습니다.');
}

module.exports = supabase;
