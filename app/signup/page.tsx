"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAuth } from "@/components/context/AuthContext";
import { useLanguage } from "@/components/context/LanguageContext";

export default function SignUpPage() {
  const router = useRouter();
  const { signUp } = useAuth();
  const { t } = useLanguage();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e: React.FormEvent)  {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      toast.error(t("toast.fillAllFields"), { id: "auth-toast" });
      return;
    }

    const success = await signUp(name, email, password);

if (!success) {
  toast.error(t("toast.couldNotCreate"), { id: "auth-toast" });
  return;
}

toast.success(t("toast.accountCreated"), { id: "auth-toast" });
router.push("/search");
router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12 text-white">
      <div className="glow-border w-full max-w-md rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 animate-fade-up">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 text-xl shadow-[0_0_30px_-6px_rgba(139,92,246,0.8)]">
          ✨
        </div>
        <h1 className="mt-4 text-center text-3xl font-bold text-gradient">
          {t("auth.signUpTitle")}
        </h1>
        <p className="mt-2 text-center text-slate-400">
          {t("auth.createAccountSubtitle")}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm text-slate-400">
              {t("auth.fullName")}
            </label>
            <input
              id="name"
              type="text"
              placeholder="Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm text-slate-400">
              {t("auth.email")}
            </label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm text-slate-400">
              {t("auth.password")}
            </label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <button
            type="submit"
            className="btn-gradient w-full rounded-2xl px-4 py-3 text-sm font-medium text-white transition hover:scale-[1.01]"
          >
            {t("auth.createAccountBtn")}
          </button>
        </form>
      </div>
    </main>
  );
}
