-- ============================================================================
-- AI BIZ CHAMP — PRO MAX ULTRA RAZORPAY + SUPABASE SCHEMA
-- Run this entire script in your Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- Enable UUID generation if not already enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. MONEY TABLE (money_records)
-- Stores every customer order, ₹2 fixed service payment, and final status.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.money_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  -- Customer Details (Name & Phone alone before payment)
  customer_name text NOT NULL,
  customer_phone text NOT NULL,

  -- Service Details
  service_slug text NOT NULL,
  service_name text NOT NULL,

  -- Fixed ₹2 Pricing (200 paise)
  amount_inr numeric(10, 2) NOT NULL DEFAULT 2.00,
  amount_paise integer NOT NULL DEFAULT 200,
  currency text NOT NULL DEFAULT 'INR',

  -- Razorpay Identifiers
  razorpay_order_id text NOT NULL UNIQUE,
  razorpay_payment_id text UNIQUE,
  payment_method text,
  receipt text NOT NULL,

  -- Lifecycle & Verification State
  status text NOT NULL DEFAULT 'created'
    CHECK (status IN ('created', 'attempted', 'authorized', 'captured', 'paid', 'failed', 'refunded')),
  verified boolean NOT NULL DEFAULT false,
  paid_at timestamptz,
  notes jsonb NOT NULL DEFAULT '{}'::jsonb
);

-- Indexes for fast lookup & reconciliation
CREATE INDEX IF NOT EXISTS idx_money_records_order_id ON public.money_records (razorpay_order_id);
CREATE INDEX IF NOT EXISTS idx_money_records_payment_id ON public.money_records (razorpay_payment_id);
CREATE INDEX IF NOT EXISTS idx_money_records_phone ON public.money_records (customer_phone);
CREATE INDEX IF NOT EXISTS idx_money_records_status ON public.money_records (status);
CREATE INDEX IF NOT EXISTS idx_money_records_created_at ON public.money_records (created_at DESC);

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.set_money_records_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_money_records_updated_at ON public.money_records;
CREATE TRIGGER trg_money_records_updated_at
  BEFORE UPDATE ON public.money_records
  FOR EACH ROW
  EXECUTE FUNCTION public.set_money_records_updated_at();

-- ----------------------------------------------------------------------------
-- 2. PAYMENT SECURITY TABLE (payment_security_logs)
-- Immutable audit trail of every signature check, webhook, dismissal, and recovery.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payment_security_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),

  money_record_id uuid REFERENCES public.money_records(id) ON DELETE SET NULL,
  razorpay_order_id text,
  razorpay_payment_id text,

  event_type text NOT NULL,
  verification_source text NOT NULL,
  signature_valid boolean,
  amount_verified_paise integer,
  ip_address text,
  user_agent text,
  idempotency_key text,
  risk_flag boolean NOT NULL DEFAULT false,
  details jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_payment_security_order_id ON public.payment_security_logs (razorpay_order_id);
CREATE INDEX IF NOT EXISTS idx_payment_security_payment_id ON public.payment_security_logs (razorpay_payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_security_event_type ON public.payment_security_logs (event_type);
CREATE INDEX IF NOT EXISTS idx_payment_security_risk ON public.payment_security_logs (risk_flag) WHERE risk_flag = true;
CREATE INDEX IF NOT EXISTS idx_payment_security_created_at ON public.payment_security_logs (created_at DESC);

-- ----------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.money_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_security_logs ENABLE ROW LEVEL SECURITY;

-- Policies for server-side API routes & Admin Dashboard
DROP POLICY IF EXISTS "Allow read money_records" ON public.money_records;
CREATE POLICY "Allow read money_records"
  ON public.money_records FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow insert money_records" ON public.money_records;
CREATE POLICY "Allow insert money_records"
  ON public.money_records FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow update money_records" ON public.money_records;
CREATE POLICY "Allow update money_records"
  ON public.money_records FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow read payment_security_logs" ON public.payment_security_logs;
CREATE POLICY "Allow read payment_security_logs"
  ON public.payment_security_logs FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow insert payment_security_logs" ON public.payment_security_logs;
CREATE POLICY "Allow insert payment_security_logs"
  ON public.payment_security_logs FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
