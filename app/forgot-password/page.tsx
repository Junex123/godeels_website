"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useLanguage } from "@/components/context/LanguageContext";

const AUTH_ACCOUNT_KEY = "home-in-account";

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");

  function handleReset(e: React.FormEvent) {
    e.preventDefault();

    const storedAccount = localStorage.getItem(AUTH_ACCOUNT_KEY);

    if (!storedAccount) {
      toast.error(t("toast.noAccountFound"), { id: "reset-toast" });
      return;
    }

    const account = JSON.parse(storedAccount);

    if (account.email !== email) {
      toast.error(t("toast.emailNoMatch"), { id: "reset-toast" });
      return;
    }

    if (!newPassword.trim()) {
      toast.error(t("toast.enterNewPassword"), { id: "reset-toast" });
      return;
    }

    const updatedAccount = {
      ...account,
      password: newPassword,
    };

    localStorage.setItem(AUTH_ACCOUNT_KEY, JSON.stringify(updatedAccount));

    toast.success(t("toast.passwordReset"), { id: "reset-toast" });
    setEmail("");
    setNewPassword("");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12 text-white">
      <div className="glow-border w-full max-w-md rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 animate-fade-up">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 text-xl shadow-[0_0_30px_-6px_rgba(139,92,246,0.8)]">
          🔑
        </div>
        <h1 className="mt-4 text-center text-3xl font-bold text-gradient">
          {t("auth.forgotTitle")}
        </h1>
        <p className="mt-2 text-center text-slate-400">
          {t("auth.forgotSubtitle")}
        </p>

        <form onSubmit={handleReset} className="mt-8 space-y-4">
          <div>
            <label htmlFor="reset-email" className="mb-1.5 block text-sm text-slate-400">
              {t("auth.accountEmail")}
            </label>
            <input
              id="reset-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <div>
            <label htmlFor="reset-password" className="mb-1.5 block text-sm text-slate-400">
              {t("auth.newPassword")}
            </label>
            <input
              id="reset-password"
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <button
            type="submit"
            className="btn-gradient w-full rounded-2xl px-4 py-3 text-sm font-medium text-white transition hover:scale-[1.01]"
          >
            {t("auth.resetBtn")}
          </button>
        </form>

        <Link
          href="/signin"
          className="mt-6 inline-block text-sm text-cyan-300 hover:text-cyan-200"
        >
          {t("auth.backToSignIn")}
        </Link>
      </div>
    </main>
  );
}
