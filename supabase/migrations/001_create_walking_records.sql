-- 001_create_walking_records.sql
-- 규칙 7 준수: 파일명 앞에 000_ 순서 번호 부여 및 supabase/migrations 폴더 보관

-- 1. walking_records 테이블 생성
CREATE TABLE IF NOT EXISTS public.walking_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ended_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    distance_meters NUMERIC NOT NULL CHECK (distance_meters >= 0),
    evaluation TEXT NOT NULL CHECK (evaluation IN ('기준 미달', '보통', '우수', '최우수')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. 주석(Comment) 추가 (문서화)
COMMENT ON TABLE public.walking_records IS '사용자의 걷기 운동 측정 기록 테이블';
COMMENT ON COLUMN public.walking_records.id IS '기록 식별자 (UUID)';
COMMENT ON COLUMN public.walking_records.started_at IS '측정 시작 시각';
COMMENT ON COLUMN public.walking_records.ended_at IS '측정 종료 시각';
COMMENT ON COLUMN public.walking_records.distance_meters IS '누적 걷기 거리 (미터 m 단위)';
COMMENT ON COLUMN public.walking_records.evaluation IS '거리 기반 평가 등급 (기준 미달 / 보통 / 우수 / 최우수)';
COMMENT ON COLUMN public.walking_records.created_at IS '레코드 생성 시각';

-- 3. Row Level Security (RLS) 설정
ALTER TABLE public.walking_records ENABLE ROW LEVEL SECURITY;

-- 4. 익명 사용자 Insert/Select 정책 추가
CREATE POLICY "Allow public insert to walking_records"
    ON public.walking_records FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Allow public select from walking_records"
    ON public.walking_records FOR SELECT
    USING (true);
