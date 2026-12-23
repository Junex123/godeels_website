"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      toast.error(t("toast.fillAllFields"), { id: "auth-toast" });
      return;
    }
    if (password.length < 8) {
      toast.error("Use a password with at least 8 characters.", { id: "auth-toast" });
      return;
    }
    setSubmitting(true);
    try {
      const success = await signUp(name.trim(), email.trim(), password);
      if (!success) {
        toast.error(t("toast.couldNotCreate"), { id: "auth-toast" });
        return;
      }
      toast.success(t("toast.accountCreated"), { id: "auth-toast" });
      router.push("/search");
      router.refresh();
    } catch {
      toast.error("We couldn’t create your account. Please try again.", { id: "auth-toast" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-[calc(100vh-76px)] items-center justify-center overflow-hidden bg-[#f7f8f4] px-4 py-12 text-[#26372c] sm:px-6">
      <div className="pointer-events-none absolute -left-28 top-10 h-72 w-72 rounded-full bg-[#e7eee1] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-[#efe9dc] blur-3xl" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#e2e8de] bg-white shadow-[0_30px_90px_-48px_rgba(31,55,39,.35)] md:grid-cols-[1fr_1.05fr]">
        <aside className="relative hidden min-h-[650px] flex-col justify-between overflow-hidden bg-[#203b2c] p-10 text-white md:flex">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(190,216,165,.2),transparent_40%),linear-gradient(145deg,#203b2c,#10271d)]" />
          <div className="relative">
            <Link href="/" className="font-serif text-2xl font-semibold tracking-tight">GoDeels</Link>
            <p className="mt-16 text-xs font-bold uppercase tracking-[0.22em] text-[#c5d6b7]">Find your place</p>
            <h1 className="mt-5 max-w-sm font-serif text-5xl leading-[1.08]">Make your next move with confidence.</h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/70">Create an account to save homes, compare options and keep property conversations organised.</p>
          </div>
          <div className="relative border-t border-white/15 pt-5 text-xs text-white/55">One account for your property journey.</div>
        </aside>

        <section className="p-6 sm:p-10 lg:p-12">
          <Link href="/" className="font-serif text-xl font-semibold text-[#254633] md:hidden">GoDeels</Link>
          <div className="mt-8 md:mt-12">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8b7047]">Get started with GoDeels</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#20392b] sm:text-4xl">{t("auth.signUpTitle")}</h2>
            <p className="mt-3 text-sm leading-6 text-[#788477]">{t("auth.createAccountSubtitle")}</p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-xs font-semibold text-[#526252]">{t("auth.fullName")}</label>
              <input id="name" type="text" autoComplete="name" required minLength={2} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your full name" className="w-full rounded-xl border border-[#dfe6dc] bg-[#fffefa] px-4 py-3.5 text-sm text-[#344538] outline-none transition placeholder:text-[#a0a99f] focus:border-[#8da184] focus:ring-2 focus:ring-[#edf3e9]" />
            </div>
            <div>
              <label htmlFor="email" className="mb-2 block text-xs font-semibold text-[#526252]">{t("auth.email")}</label>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-[#dfe6dc] bg-[#fffefa] px-4 py-3.5 text-sm text-[#344538] outline-none transition placeholder:text-[#a0a99f] focus:border-[#8da184] focus:ring-2 focus:ring-[#edf3e9]" />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-xs font-semibold text-[#526252]">{t("auth.password")}</label>
              <div className="relative">
                <input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" className="w-full rounded-xl border border-[#dfe6dc] bg-[#fffefa] px-4 py-3.5 pr-20 text-sm text-[#344538] outline-none transition placeholder:text-[#a0a99f] focus:border-[#8da184] focus:ring-2 focus:ring-[#edf3e9]" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-3 text-xs font-semibold text-[#718071] hover:text-[#254633]">{showPassword ? "Hide" : "Show"}</button>
              </div>
              <p className="mt-2 text-[11px] text-[#929b90]">Use at least 8 characters.</p>
            </div>
            <button type="submit" disabled={submitting} className="flex w-full items-center justify-center rounded-xl bg-[#254633] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#365b42] disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Creating account…" : t("auth.createAccountBtn")}</button>
          </form>

          <p className="mt-7 text-center text-sm text-[#788477]">Already have an account?{" "}<Link href="/signin" className="font-semibold text-[#456344] hover:underline">{t("auth.signInBtn")}</Link></p>
          <Link href="/" className="mt-8 inline-flex text-xs font-medium text-[#879187] hover:text-[#254633]">← Back to GoDeels</Link>
        </section>
      </div>
    </main>
  );
}
