"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  supabase,
  type ContactSubmission,
  type MoneyRecord,
  type PaymentSecurityLog,
} from "@/lib/supabase";

const ADMIN_SESSION_KEY = "aibizchamp_admin_session";

interface AdminSession {
  id: string;
  username: string;
  loggedInAt: string;
}

export default function AdminDashboard() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Login form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Tab state
  const [activeTab, setActiveTab] = useState<"enquiries" | "money" | "security">("enquiries");

  // Enquiries state
  const [enquiries, setEnquiries] = useState<ContactSubmission[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Money & Security state
  const [moneyRecords, setMoneyRecords] = useState<MoneyRecord[]>([]);
  const [securityLogs, setSecurityLogs] = useState<PaymentSecurityLog[]>([]);
  const [reconcilingAll, setReconcilingAll] = useState(false);

  const fetchEnquiries = useCallback(async () => {
    setLoadingEnquiries(true);
    setFetchError(null);
    try {
      const [enqRes, moneyRes, secRes] = await Promise.all([
        supabase
          .from("contact_submissions")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("money_records")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("payment_security_logs")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(200),
      ]);

      if (enqRes.error) throw enqRes.error;
      setEnquiries((enqRes.data as ContactSubmission[]) || []);
      if (!moneyRes.error) {
        setMoneyRecords((moneyRes.data as MoneyRecord[]) || []);
      }
      if (!secRes.error) {
        setSecurityLogs((secRes.data as PaymentSecurityLog[]) || []);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to load data from Supabase.";
      setFetchError(msg);
    } finally {
      setLoadingEnquiries(false);
    }
  }, []);

  const handleReconcilePending = async () => {
    const pendingIds = moneyRecords
      .filter((r) => !r.verified && r.razorpay_order_id)
      .map((r) => r.razorpay_order_id);
    if (pendingIds.length === 0) return;

    setReconcilingAll(true);
    try {
      await fetch("/api/razorpay/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderIds: pendingIds, reason: "admin_bulk_reconcile" }),
      });
      await fetchEnquiries();
    } finally {
      setReconcilingAll(false);
    }
  };

  // Restore session from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(ADMIN_SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AdminSession;
        if (parsed && parsed.username) {
          setSession(parsed);
        }
      }
    } catch {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    } finally {
      setCheckingSession(false);
    }
  }, []);

  // Fetch enquiries whenever authenticated
  useEffect(() => {
    if (session) {
      fetchEnquiries();
    }
  }, [session, fetchEnquiries]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setLoginError("Please enter both username and password.");
      return;
    }

    setLoggingIn(true);
    try {
      const { data, error } = await supabase
        .from("admin")
        .select("id, username")
        .eq("username", trimmedUser)
        .eq("password", password)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        setLoginError("Invalid username or password.");
        return;
      }

      const newSession: AdminSession = {
        id: String(data.id),
        username: data.username,
        loggedInAt: new Date().toISOString(),
      };
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(newSession));
      setSession(newSession);
      setPassword("");
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to verify credentials. Check Supabase connection and RLS policies.";
      setLoginError(msg);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    setSession(null);
    setEnquiries([]);
    setSearchQuery("");
  };

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return enquiries;
    return enquiries.filter((item) => {
      return (
        item.name?.toLowerCase().includes(q) ||
        item.email?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.service?.toLowerCase().includes(q) ||
        item.message?.toLowerCase().includes(q) ||
        item.status?.toLowerCase().includes(q)
      );
    });
  }, [enquiries, searchQuery]);

  const filteredMoneyRecords = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return moneyRecords;
    return moneyRecords.filter((rec) => {
      return (
        rec.customer_name?.toLowerCase().includes(q) ||
        rec.customer_phone?.toLowerCase().includes(q) ||
        rec.service_name?.toLowerCase().includes(q) ||
        rec.service_slug?.toLowerCase().includes(q) ||
        rec.razorpay_order_id?.toLowerCase().includes(q) ||
        rec.razorpay_payment_id?.toLowerCase().includes(q) ||
        rec.payment_method?.toLowerCase().includes(q) ||
        rec.receipt?.toLowerCase().includes(q) ||
        rec.status?.toLowerCase().includes(q)
      );
    });
  }, [moneyRecords, searchQuery]);

  const filteredSecurityLogs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return securityLogs;
    return securityLogs.filter((log) => {
      return (
        log.event_type?.toLowerCase().includes(q) ||
        log.verification_source?.toLowerCase().includes(q) ||
        log.razorpay_order_id?.toLowerCase().includes(q) ||
        log.razorpay_payment_id?.toLowerCase().includes(q) ||
        log.ip_address?.toLowerCase().includes(q)
      );
    });
  }, [securityLogs, searchQuery]);

  const paymentStats = useMemo(() => {
    const paid = moneyRecords.filter((r) => r.verified || r.status === "paid");
    const totalRevenueInr = paid.reduce((sum, r) => sum + Number(r.amount_inr || 0), 0);
    const uniqueCustomers = new Set(paid.map((r) => r.customer_phone)).size;
    const pendingCount = moneyRecords.filter((r) => !r.verified && r.status !== "paid").length;
    const riskCount = securityLogs.filter((l) => l.risk_flag).length;
    return {
      totalRevenueInr,
      paidCount: paid.length,
      uniqueCustomers,
      pendingCount,
      riskCount,
    };
  }, [moneyRecords, securityLogs]);

  const handleReconcileSingle = async (orderId: string) => {
    setReconcilingAll(true);
    try {
      await fetch("/api/razorpay/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, reason: "admin_single_reconcile" }),
      });
      await fetchEnquiries();
    } finally {
      setReconcilingAll(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#090909] text-[#FFF4E5] flex items-center justify-center pt-24">
        <p className="text-sm font-mono font-bold text-[#F7E4C8]">Loading admin portal...</p>
      </div>
    );
  }

  // ── Unauthenticated: Clean Admin Login ──
  if (!session) {
    return (
      <div className="min-h-screen bg-[#090909] text-[#FFF4E5] flex items-center justify-center px-4 pt-28 pb-20">
        <div className="w-full max-w-md rounded-2xl border-2 border-[#FF5A00]/85 bg-[#141414] p-7 sm:p-8 shadow-[0_0_40px_rgba(255,90,0,0.2)]">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#FF5A00]/70 bg-[#090909] text-[#FF8533] text-xs font-mono font-black uppercase tracking-wider mb-4">
            <span className="w-2 h-2 rounded-full bg-[#FF5A00]" />
            <span>AI Biz Champ · Admin</span>
          </div>

          <h1 className="font-heading text-2xl sm:text-3xl font-black text-[#FFF4E5] mb-2">
            Admin Sign In
          </h1>
          <p className="text-sm text-[#F7E4C8] font-semibold mb-6">
            Enter your administrator credentials to view website enquiries.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-mono font-bold uppercase tracking-wider text-[#F7E4C8] mb-1.5"
              >
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full px-4 py-3 rounded-xl bg-[#090909] border-2 border-[#FF5A00]/70 text-[#FFF4E5] placeholder-[#E6CFAF]/50 text-sm font-semibold focus:outline-none focus:border-[#FFF4E5]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-mono font-bold uppercase tracking-wider text-[#F7E4C8] mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-3 rounded-xl bg-[#090909] border-2 border-[#FF5A00]/70 text-[#FFF4E5] placeholder-[#E6CFAF]/50 text-sm font-semibold focus:outline-none focus:border-[#FFF4E5]"
                required
              />
            </div>

            {loginError && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/70 bg-red-950/50 px-4 py-2.5 text-xs sm:text-sm font-bold text-red-200"
              >
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#FF5A00] via-[#FF7A2E] to-[#FF5A00] text-[#FFF4E5] border-2 border-[#FFF4E5]/85 font-black text-sm uppercase tracking-wider hover:opacity-95 transition-opacity disabled:opacity-50 cursor-pointer"
            >
              {loggingIn ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#FF5A00]/30 text-center">
            <Link
              href="/"
              className="text-xs font-bold text-[#F7E4C8] hover:text-[#FF5A00] transition-colors no-underline"
            >
              ← Back to AI Biz Champ Homepage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Authenticated: Enquiries Dashboard ──
  return (
    <div className="min-h-screen bg-[#090909] text-[#FFF4E5] pt-28 sm:pt-36 pb-20">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b-2 border-[#FF5A00]/60">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#FF5A00] bg-[#141414] text-[#FF8533] text-xs font-mono font-black uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-[#FF5A00]" />
              <span>Signed in as {session.username}</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-4xl font-black text-[#FFF4E5]">
              Enquiries Dashboard
            </h1>
            <p className="text-sm text-[#F7E4C8] font-semibold mt-1">
              Showing {filteredEnquiries.length} of {enquiries.length} contact submissions (newest first).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={fetchEnquiries}
              disabled={loadingEnquiries}
              className="px-4 py-2.5 rounded-full border-2 border-[#FF5A00] bg-[#141414] text-[#FFF4E5] text-xs font-black uppercase tracking-wider hover:bg-[#FF5A00] transition-colors cursor-pointer disabled:opacity-50"
            >
              {loadingEnquiries ? "Refreshing..." : "↻ Refresh"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FF5A00] to-[#FF7A2E] text-[#FFF4E5] border-2 border-[#FFF4E5]/85 text-xs font-black uppercase tracking-wider hover:opacity-95 transition-opacity cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Payment & Revenue KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="rounded-2xl border-2 border-emerald-500/60 bg-[#141414] p-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 font-bold block mb-1">
              Total Revenue Paid
            </span>
            <div className="font-heading text-2xl sm:text-3xl font-black text-[#FFF4E5]">
              ₹{paymentStats.totalRevenueInr.toLocaleString("en-IN")}
            </div>
            <span className="text-xs text-[#F7E4C8]/80 font-semibold">
              {paymentStats.paidCount} verified payments
            </span>
          </div>

          <div className="rounded-2xl border-2 border-[#FF5A00]/60 bg-[#141414] p-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#FF8533] font-bold block mb-1">
              Paying Customers
            </span>
            <div className="font-heading text-2xl sm:text-3xl font-black text-[#FFF4E5]">
              {paymentStats.uniqueCustomers}
            </div>
            <span className="text-xs text-[#F7E4C8]/80 font-semibold">
              Unique phone numbers
            </span>
          </div>

          <div className="rounded-2xl border-2 border-[#FF5A00]/60 bg-[#141414] p-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#FF8533] font-bold block mb-1">
              Pending / Unverified
            </span>
            <div className="font-heading text-2xl sm:text-3xl font-black text-[#FFF4E5]">
              {paymentStats.pendingCount}
            </div>
            <span className="text-xs text-[#F7E4C8]/80 font-semibold">
              {paymentStats.pendingCount > 0 ? "Click Reconcile to sync" : "All orders synced"}
            </span>
          </div>

          <div className="rounded-2xl border-2 border-[#FF5A00]/60 bg-[#141414] p-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#FF8533] font-bold block mb-1">
              Security Audit
            </span>
            <div className="font-heading text-2xl sm:text-3xl font-black text-[#FFF4E5]">
              {paymentStats.riskCount === 0 ? "100% Safe" : `${paymentStats.riskCount} Alerts`}
            </div>
            <span className="text-xs text-[#F7E4C8]/80 font-semibold">
              {securityLogs.length} logged events
            </span>
          </div>
        </div>

        {/* Search / Filter & Tabs Bar */}
        <div className="mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("enquiries")}
              className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider border-2 cursor-pointer transition-colors ${
                activeTab === "enquiries"
                  ? "bg-[#FF5A00] border-[#FFF4E5] text-[#FFF4E5]"
                  : "bg-[#141414] border-[#FF5A00]/60 text-[#F7E4C8] hover:border-[#FF5A00]"
              }`}
            >
              Enquiries ({enquiries.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("money")}
              className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider border-2 cursor-pointer transition-colors ${
                activeTab === "money"
                  ? "bg-[#FF5A00] border-[#FFF4E5] text-[#FFF4E5]"
                  : "bg-[#141414] border-[#FF5A00]/60 text-[#F7E4C8] hover:border-[#FF5A00]"
              }`}
            >
              Money Table ({moneyRecords.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("security")}
              className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider border-2 cursor-pointer transition-colors ${
                activeTab === "security"
                  ? "bg-[#FF5A00] border-[#FFF4E5] text-[#FFF4E5]"
                  : "bg-[#141414] border-[#FF5A00]/60 text-[#F7E4C8] hover:border-[#FF5A00]"
              }`}
            >
              Payment Security ({securityLogs.length})
            </button>
            {activeTab === "money" && moneyRecords.some((r) => !r.verified) && (
              <button
                type="button"
                onClick={handleReconcilePending}
                disabled={reconcilingAll}
                className="px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider border-2 border-emerald-500 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-800/60 cursor-pointer disabled:opacity-50"
              >
                {reconcilingAll ? "Reconciling..." : "⚡ Reconcile Pending"}
              </button>
            )}
          </div>

          <div className="relative w-full lg:max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === "enquiries"
                  ? "Filter enquiries by name, email, phone, service..."
                  : activeTab === "money"
                  ? "Filter payments by customer, phone, service, order ID..."
                  : "Filter security logs by event, source, order ID, IP..."
              }
              className="w-full px-4 py-2.5 rounded-xl bg-[#141414] border-2 border-[#FF5A00]/70 text-[#FFF4E5] placeholder-[#E6CFAF]/60 text-sm font-semibold focus:outline-none focus:border-[#FFF4E5]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-3 text-xs font-bold text-[#F7E4C8] hover:text-[#FFF4E5] cursor-pointer"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Error State */}
        {fetchError && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-500/70 bg-red-950/50 p-4 text-sm font-bold text-red-200"
          >
            {fetchError}
          </div>
        )}

        {/* Responsive Tables */}
        {activeTab === "enquiries" && (
        <div className="rounded-2xl border-2 border-[#FF5A00]/70 bg-[#141414] overflow-hidden shadow-lg">
          {loadingEnquiries && enquiries.length === 0 ? (
            <div className="p-10 text-center text-sm font-bold text-[#F7E4C8]">
              Fetching enquiries from Supabase...
            </div>
          ) : filteredEnquiries.length === 0 ? (
            <div className="p-10 text-center text-sm font-bold text-[#F7E4C8]">
              {searchQuery
                ? `No enquiries match "${searchQuery}".`
                : "No contact submissions found yet."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="bg-[#0D0D0D] border-b-2 border-[#FF5A00]/60 text-xs font-mono uppercase tracking-wider text-[#FF8533]">
                    <th className="py-3.5 px-4">Submitted</th>
                    <th className="py-3.5 px-4">Name</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Phone</th>
                    <th className="py-3.5 px-4">Service</th>
                    <th className="py-3.5 px-4">Message</th>
                    <th className="py-3.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FF5A00]/25 text-sm">
                  {filteredEnquiries.map((row) => (
                    <tr
                      key={row.id || `${row.email}-${row.created_at}`}
                      className="hover:bg-[#090909]/60 transition-colors align-top"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono text-[#F7E4C8]">
                        {row.created_at
                          ? new Date(row.created_at).toLocaleString("en-IN", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "—"}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#FFF4E5] whitespace-nowrap">
                        {row.name}
                      </td>
                      <td className="py-3.5 px-4 text-[#F7E4C8] font-semibold whitespace-nowrap">
                        <a
                          href={`mailto:${row.email}`}
                          className="hover:text-[#FF5A00] transition-colors no-underline text-inherit"
                        >
                          {row.email}
                        </a>
                      </td>
                      <td className="py-3.5 px-4 text-[#F7E4C8] font-mono text-xs whitespace-nowrap">
                        {row.phone || "—"}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {row.service ? (
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#090909] border border-[#FF5A00]/60 text-xs font-bold text-[#FF8533]">
                            {row.service}
                          </span>
                        ) : (
                          <span className="text-[#F7E4C8]/60 text-xs">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#F7E4C8] font-medium max-w-md whitespace-pre-wrap break-words">
                        {row.message}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FF5A00]/15 border border-[#FF5A00]/50 text-xs font-mono font-bold text-[#FFF4E5]">
                          {row.status || "new"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        )}

        {activeTab === "money" && (
          <div className="rounded-2xl border-2 border-[#FF5A00]/70 bg-[#141414] overflow-hidden shadow-lg">
            {filteredMoneyRecords.length === 0 ? (
              <div className="p-10 text-center text-sm font-bold text-[#F7E4C8]">
                {searchQuery
                  ? `No payment records match "${searchQuery}".`
                  : "No money records yet. Run supabase/razorpay_tables.sql and test a ₹2 payment."}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[980px]">
                  <thead>
                    <tr className="bg-[#0D0D0D] border-b-2 border-[#FF5A00]/60 text-xs font-mono uppercase tracking-wider text-[#FF8533]">
                      <th className="py-3.5 px-4">Created / Paid</th>
                      <th className="py-3.5 px-4">Customer</th>
                      <th className="py-3.5 px-4">Phone</th>
                      <th className="py-3.5 px-4">Service</th>
                      <th className="py-3.5 px-4">Amount</th>
                      <th className="py-3.5 px-4">Method</th>
                      <th className="py-3.5 px-4">Order / Payment / Receipt</th>
                      <th className="py-3.5 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#FF5A00]/25 text-sm">
                    {filteredMoneyRecords.map((rec) => (
                      <tr key={rec.id || rec.razorpay_order_id} className="hover:bg-[#090909]/60 align-top">
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono text-[#F7E4C8]">
                          <div>
                            {rec.created_at
                              ? new Date(rec.created_at).toLocaleString("en-IN", {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                })
                              : "—"}
                          </div>
                          {rec.paid_at && (
                            <div className="text-emerald-400 mt-0.5">
                              Paid:{" "}
                              {new Date(rec.paid_at).toLocaleString("en-IN", {
                                dateStyle: "short",
                                timeStyle: "short",
                              })}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#FFF4E5] whitespace-nowrap">
                          {rec.customer_name}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#F7E4C8] whitespace-nowrap">
                          <a
                            href={`tel:${rec.customer_phone}`}
                            className="hover:text-[#FF5A00] no-underline text-inherit"
                          >
                            {rec.customer_phone}
                          </a>
                        </td>
                        <td className="py-3.5 px-4 text-[#F7E4C8] font-semibold">
                          <div>{rec.service_name}</div>
                          <div className="text-[11px] font-mono text-[#F7E4C8]/60">
                            {rec.service_slug}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-black text-[#FFF4E5] whitespace-nowrap">
                          ₹{rec.amount_inr}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs uppercase text-[#FF8533] whitespace-nowrap">
                          {rec.payment_method || "—"}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#F7E4C8]">
                          <div>Order: {rec.razorpay_order_id}</div>
                          {rec.razorpay_payment_id && (
                            <div className="text-[#FF8533]">Pay: {rec.razorpay_payment_id}</div>
                          )}
                          <div className="text-[11px] text-[#F7E4C8]/60">
                            Rcpt: {rec.receipt}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border ${
                                rec.verified
                                  ? "bg-emerald-950/60 border-emerald-500 text-emerald-300"
                                  : "bg-[#FF5A00]/15 border-[#FF5A00]/60 text-[#FFF4E5]"
                              }`}
                            >
                              {rec.verified ? `✓ ${rec.status}` : rec.status}
                            </span>
                            {!rec.verified && (
                              <button
                                type="button"
                                onClick={() => handleReconcileSingle(rec.razorpay_order_id)}
                                disabled={reconcilingAll}
                                className="px-2 py-0.5 rounded-full bg-[#090909] border border-[#FF5A00] text-[10px] font-mono font-bold text-[#FF8533] hover:bg-[#FF5A00] hover:text-[#FFF4E5] cursor-pointer disabled:opacity-50"
                              >
                                Sync
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "security" && (
          <div className="rounded-2xl border-2 border-[#FF5A00]/70 bg-[#141414] overflow-hidden shadow-lg">
            {filteredSecurityLogs.length === 0 ? (
              <div className="p-10 text-center text-sm font-bold text-[#F7E4C8]">
                {searchQuery
                  ? `No security logs match "${searchQuery}".`
                  : "No payment security logs yet."}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[980px]">
                  <thead>
                    <tr className="bg-[#0D0D0D] border-b-2 border-[#FF5A00]/60 text-xs font-mono uppercase tracking-wider text-[#FF8533]">
                      <th className="py-3.5 px-4">Time</th>
                      <th className="py-3.5 px-4">Event</th>
                      <th className="py-3.5 px-4">Source</th>
                      <th className="py-3.5 px-4">Order / Payment ID</th>
                      <th className="py-3.5 px-4">Amount</th>
                      <th className="py-3.5 px-4">Signature</th>
                      <th className="py-3.5 px-4">IP Address</th>
                      <th className="py-3.5 px-4">Risk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#FF5A00]/25 text-sm">
                    {filteredSecurityLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#090909]/60 align-top">
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono text-[#F7E4C8]">
                          {log.created_at
                            ? new Date(log.created_at).toLocaleString("en-IN", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })
                            : "—"}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-[#FFF4E5]">{log.event_type}</td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#F7E4C8]">{log.verification_source}</td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#F7E4C8]">
                          <div>{log.razorpay_order_id || "—"}</div>
                          {log.razorpay_payment_id && (
                            <div className="text-[#FF8533]">{log.razorpay_payment_id}</div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#FFF4E5]">
                          {typeof log.amount_verified_paise === "number"
                            ? `₹${(log.amount_verified_paise / 100).toFixed(2)}`
                            : "—"}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs">
                          {log.signature_valid === true ? (
                            <span className="text-emerald-400 font-bold">VALID</span>
                          ) : log.signature_valid === false ? (
                            <span className="text-red-400 font-bold">INVALID</span>
                          ) : (
                            <span className="text-[#F7E4C8]/60">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#F7E4C8]">
                          {log.ip_address || "—"}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs">
                          {log.risk_flag ? (
                            <span className="px-2 py-0.5 rounded-full bg-red-950/70 border border-red-500 text-red-300 font-bold">
                              HIGH RISK
                            </span>
                          ) : (
                            <span className="text-emerald-400">SAFE</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
