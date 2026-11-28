-- =============================================================================
-- Migration 0004: Marketplace Entities & Strict Row-Level Security (Phase 3)
-- =============================================================================
-- Aligns with ADR-0004 (Supabase + PostGIS + RLS) and DPDP Act 2023 privacy.
-- Requires: 0001_extensions_and_profiles.sql, 0002_buildings_and_designs.sql

CREATE TABLE IF NOT EXISTS public.businesses (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id            uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  legal_name          text NOT NULL,
  trade_name          text NOT NULL,
  gst_number          text CHECK (gst_number IS NULL OR gst_number ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$'),
  udyam_number        text CHECK (udyam_number IS NULL OR udyam_number ~ '^UDYAM-[A-Z]{2}-[0-9]{2}-[0-9]{7}$'),
  verification_status text NOT NULL DEFAULT 'pending'
                      CHECK (verification_status IN ('pending', 'verified', 'rejected', 'suspended')),
  verified_at         timestamptz,
  verified_by         uuid REFERENCES public.profiles(id),
  subscription_tier   text NOT NULL DEFAULT 'free',
  commission_bps      integer NOT NULL DEFAULT 0 CHECK (commission_bps BETWEEN 0 AND 2000),
  portfolio_photos    text[] NOT NULL DEFAULT '{}',
  kscst_trained       boolean NOT NULL DEFAULT false,
  created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_businesses_verification ON public.businesses (verification_status);
CREATE INDEX IF NOT EXISTS idx_businesses_owner ON public.businesses (owner_id);

CREATE TABLE IF NOT EXISTS public.business_services (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id  uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  service_type text NOT NULL
               CHECK (service_type IN ('installer', 'plumber', 'tank_maker', 'filter_maker', 'civil_contractor', 'consultant', 'maintenance')),
  min_job_inr  integer CHECK (min_job_inr IS NULL OR min_job_inr >= 0)
);

CREATE INDEX IF NOT EXISTS idx_business_services_biz ON public.business_services (business_id);

CREATE TABLE IF NOT EXISTS public.service_areas (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  label       text NOT NULL,
  area_geom   geography(MultiPolygon, 4326) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_service_areas_geom ON public.service_areas USING GIST (area_geom);
CREATE INDEX IF NOT EXISTS idx_service_areas_biz ON public.service_areas (business_id);

CREATE TABLE IF NOT EXISTS public.catalogue_items (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id    uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  category       text NOT NULL
                 CHECK (category IN ('tank', 'filter', 'first_flush', 'gutter', 'pipe', 'recharge_ring', 'pump', 'sensor')),
  name           text NOT NULL,
  specs_json     jsonb NOT NULL DEFAULT '{}'::jsonb,
  unit_price_inr numeric(12, 2) NOT NULL CHECK (unit_price_inr >= 0),
  unit           text NOT NULL,
  in_stock       boolean NOT NULL DEFAULT true
);

CREATE INDEX IF NOT EXISTS idx_catalogue_items_biz ON public.catalogue_items (business_id);

CREATE TABLE IF NOT EXISTS public.quote_requests (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id   uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  design_id      uuid NOT NULL REFERENCES public.designs(id) ON DELETE CASCADE,
  target_biz_ids uuid[] NOT NULL CHECK (cardinality(target_biz_ids) BETWEEN 1 AND 5),
  notes          text,
  status         text NOT NULL DEFAULT 'open'
                 CHECK (status IN ('open', 'quoted', 'awarded', 'cancelled', 'expired')),
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_quote_requests_requester ON public.quote_requests (requester_id);
CREATE INDEX IF NOT EXISTS idx_quote_requests_targets ON public.quote_requests USING GIN (target_biz_ids);

CREATE TABLE IF NOT EXISTS public.quotes (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_request_id uuid NOT NULL REFERENCES public.quote_requests(id) ON DELETE CASCADE,
  business_id      uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  line_items_json  jsonb NOT NULL,
  total_inr        numeric(12, 2) NOT NULL CHECK (total_inr >= 0),
  est_days         integer CHECK (est_days IS NULL OR est_days > 0),
  warranty_months  integer CHECK (warranty_months IS NULL OR warranty_months >= 0),
  valid_until      date,
  status           text NOT NULL DEFAULT 'submitted'
                   CHECK (status IN ('draft', 'submitted', 'accepted', 'declined', 'withdrawn')),
  created_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (quote_request_id, business_id)
);

CREATE INDEX IF NOT EXISTS idx_quotes_rfq ON public.quotes (quote_request_id);

CREATE TABLE IF NOT EXISTS public.jobs (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id          uuid NOT NULL UNIQUE REFERENCES public.quotes(id) ON DELETE RESTRICT,
  requester_id      uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  business_id       uuid NOT NULL REFERENCES public.businesses(id) ON DELETE RESTRICT,
  status            text NOT NULL DEFAULT 'requested'
                    CHECK (status IN ('requested', 'surveyed', 'quoted', 'installing', 'done', 'cancelled')),
  site_visit_at     timestamptz,
  completed_at      timestamptz,
  completion_photos text[] NOT NULL DEFAULT '{}',
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_jobs_requester ON public.jobs (requester_id);
CREATE INDEX IF NOT EXISTS idx_jobs_business ON public.jobs (business_id);

CREATE TABLE IF NOT EXISTS public.job_events (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  job_id       uuid NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  actor_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  event_type   text NOT NULL,
  payload_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_job_events_job ON public.job_events (job_id);

CREATE TABLE IF NOT EXISTS public.reviews (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id      uuid NOT NULL UNIQUE REFERENCES public.jobs(id) ON DELETE CASCADE,
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  rating      smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     text NOT NULL,
  photos      text[] NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- =============================================================================
-- Row-Level Security (RLS) Policies (Zero Public PII / Zero Competitor Leaks)
-- =============================================================================
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalogue_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY businesses_public_read_verified ON public.businesses
  FOR SELECT USING (verification_status = 'verified' OR owner_id = auth.uid());

CREATE POLICY businesses_owner_write ON public.businesses
  FOR ALL USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

CREATE POLICY rfq_requester_or_targeted_business ON public.quote_requests
  FOR SELECT USING (
    requester_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.owner_id = auth.uid() AND b.id = ANY(target_biz_ids)
    )
  );

CREATE POLICY rfq_requester_insert ON public.quote_requests
  FOR INSERT WITH CHECK (requester_id = auth.uid());

-- Competitors CANNOT inspect each other's quotes
CREATE POLICY quotes_requester_or_author ON public.quotes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.quote_requests r
      WHERE r.id = quote_request_id AND r.requester_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = business_id AND b.owner_id = auth.uid()
    )
  );

CREATE POLICY jobs_participants_only ON public.jobs
  FOR SELECT USING (
    requester_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = business_id AND b.owner_id = auth.uid()
    )
  );

-- Reviews allowed ONLY by the job requester AFTER parent job reaches 'done'
CREATE POLICY reviews_public_read ON public.reviews
  FOR SELECT USING (true);

CREATE POLICY reviews_completed_job_only ON public.reviews
  FOR INSERT WITH CHECK (
    reviewer_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.jobs j
      WHERE j.id = job_id AND j.requester_id = auth.uid() AND j.status = 'done'
    )
  );
