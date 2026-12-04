"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { supabase, type ContactSubmission } from "@/lib/supabase";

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

  // Enquiries state
  const [enquiries, setEnquiries] = useState<ContactSubmission[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchEnquiries = useCallback(async () => {
    setLoadingEnquiries(true);
    setFetchError(null);
    try {
      const { data, error } = await supabase
        .from("contact_submissions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setEnquiries((data as ContactSubmission[]) || []);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to load enquiries from Supabase.";
      setFetchError(msg);
    } finally {
      setLoadingEnquiries(false);
    }
  }, []);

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

        {/* Search / Filter Bar */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by name, email, phone, service, or message..."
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

        {/* Responsive Enquiries Table */}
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
      </div>
    </div>
  );
}
