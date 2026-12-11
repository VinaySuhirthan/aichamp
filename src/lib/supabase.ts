import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  "https://tmzlbmhwnzjyekfjufhp.supabase.co";

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_WyBVwF2pL_O3aG7T4nIapQ_SGVGydiC";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export function getSupabaseServerClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (serviceRoleKey) {
    return createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return supabase;
}

export interface ContactSubmission {
  id?: string;
  created_at?: string;
  name: string;
  email: string;
  phone?: string | null;
  service?: string | null;
  message: string;
  status?: string;
}

export type MoneyRecordStatus =
  | "created"
  | "attempted"
  | "authorized"
  | "captured"
  | "paid"
  | "failed"
  | "refunded";

export interface MoneyRecord {
  id?: string;
  created_at?: string;
  updated_at?: string;
  customer_name: string;
  customer_phone: string;
  service_slug: string;
  service_name: string;
  amount_inr: number;
  amount_paise: number;
  currency: string;
  razorpay_order_id: string;
  razorpay_payment_id?: string | null;
  payment_method?: string | null;
  receipt: string;
  status: MoneyRecordStatus;
  verified: boolean;
  paid_at?: string | null;
  notes?: Record<string, unknown>;
}

export interface PaymentSecurityLog {
  id?: string;
  created_at?: string;
  money_record_id?: string | null;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  event_type: string;
  verification_source: string;
  signature_valid?: boolean | null;
  amount_verified_paise?: number | null;
  ip_address?: string | null;
  user_agent?: string | null;
  idempotency_key?: string | null;
  risk_flag?: boolean;
  details?: Record<string, unknown>;
}
