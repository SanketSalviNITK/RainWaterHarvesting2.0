-- =============================================================================
-- Migration 0005: IoT Tank Sensors, Anonymised Impact Aggregates & CSR (Phase 4)
-- =============================================================================
-- Enforces DPDP Act 2023 k-anonymity (>= 5 installations) on public impact reads
-- and strict owner-only isolation on per-home ESP32 tank telemetry.

CREATE TABLE IF NOT EXISTS public.sensors (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id     uuid NOT NULL REFERENCES public.buildings(id) ON DELETE CASCADE,
  owner_id        uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  device_uid      text NOT NULL UNIQUE,
  sensor_model    text NOT NULL DEFAULT 'esp32_ultrasonic_v1'
                  CHECK (sensor_model IN ('esp32_ultrasonic_v1', 'esp32_pressure_v1')),
  tank_height_cm  numeric(6, 2) NOT NULL CHECK (tank_height_cm > 0),
  sensor_offset_cm numeric(5, 2) NOT NULL DEFAULT 15 CHECK (sensor_offset_cm >= 0),
  tank_capacity_l numeric(12, 2) NOT NULL CHECK (tank_capacity_l > 0),
  ingest_key_hash text NOT NULL,
  last_seen_at    timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sensors_owner ON public.sensors (owner_id);
CREATE INDEX IF NOT EXISTS idx_sensors_building ON public.sensors (building_id);

CREATE TABLE IF NOT EXISTS public.sensor_readings (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sensor_id     uuid NOT NULL REFERENCES public.sensors(id) ON DELETE CASCADE,
  recorded_at   timestamptz NOT NULL DEFAULT now(),
  distance_cm   numeric(6, 2) NOT NULL CHECK (distance_cm >= 0),
  fill_pct      numeric(5, 2) NOT NULL CHECK (fill_pct BETWEEN 0 AND 100),
  volume_litres numeric(12, 2) NOT NULL CHECK (volume_litres >= 0),
  battery_mv    integer CHECK (battery_mv IS NULL OR battery_mv BETWEEN 2500 AND 5500),
  rssi_dbm      integer CHECK (rssi_dbm IS NULL OR rssi_dbm BETWEEN -120 AND 0)
);

CREATE INDEX IF NOT EXISTS idx_sensor_readings_recent ON public.sensor_readings (sensor_id, recorded_at DESC);

CREATE TABLE IF NOT EXISTS public.impact_aggregates (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  geo_level        text NOT NULL CHECK (geo_level IN ('ward', 'city', 'block', 'district', 'state')),
  geo_code         text NOT NULL,
  label            text NOT NULL,
  state_name       text NOT NULL,
  period_month     date NOT NULL,
  installation_cnt integer NOT NULL DEFAULT 0 CHECK (installation_cnt >= 0),
  compliant_pct    numeric(5, 2) NOT NULL DEFAULT 0 CHECK (compliant_pct BETWEEN 0 AND 100),
  est_litres_saved bigint NOT NULL DEFAULT 0 CHECK (est_litres_saved >= 0),
  est_co2_kg_saved numeric(12, 2) NOT NULL DEFAULT 0 CHECK (est_co2_kg_saved >= 0),
  geom             geography(MultiPolygon, 4326),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (geo_level, geo_code, period_month)
);

CREATE INDEX IF NOT EXISTS idx_impact_aggregates_geom ON public.impact_aggregates USING GIST (geom);

CREATE TABLE IF NOT EXISTS public.csr_funding_campaigns (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title                     text NOT NULL,
  block_name                text NOT NULL,
  district_name             text NOT NULL,
  state_name                text NOT NULL,
  cgwb_category             text NOT NULL CHECK (cgwb_category IN ('critical', 'over_exploited')),
  beneficiary_type          text NOT NULL CHECK (beneficiary_type IN ('govt_school', 'gram_panchayat', 'primary_health_centre', 'anganwadi')),
  roof_area_m2              numeric(10, 2) NOT NULL CHECK (roof_area_m2 > 0),
  est_annual_litres_harvest bigint NOT NULL CHECK (est_annual_litres_harvest > 0),
  budget_inr                numeric(12, 2) NOT NULL CHECK (budget_inr > 0),
  funded_inr                numeric(12, 2) NOT NULL DEFAULT 0 CHECK (funded_inr >= 0),
  status                    text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'funded', 'installing', 'commissioned')),
  created_at                timestamptz NOT NULL DEFAULT now()
);

-- =============================================================================
-- Row-Level Security (RLS) Policies
-- =============================================================================
ALTER TABLE public.sensors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sensor_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impact_aggregates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.csr_funding_campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY sensors_owner_only ON public.sensors
  FOR ALL USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

CREATE POLICY sensor_readings_owner_read ON public.sensor_readings
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.sensors s WHERE s.id = sensor_id AND s.owner_id = auth.uid())
  );

-- DPDP k-anonymity: public API can ONLY read aggregates with >= 5 homes
CREATE POLICY impact_aggregates_k_anonymous_public_read ON public.impact_aggregates
  FOR SELECT USING (installation_cnt >= 5);

CREATE POLICY csr_campaigns_public_read ON public.csr_funding_campaigns
  FOR SELECT USING (true);
