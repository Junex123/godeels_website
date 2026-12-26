"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "@/components/context/AuthContext";
import { useLanguage } from "@/components/context/LanguageContext";

type SignupType = "customer" | "agent";

export default function SignUpPage() {
  const router = useRouter();
  const { signUp } = useAuth();
  const { t } = useLanguage();
  const [signupType, setSignupType] = useState<SignupType>("customer");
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
      const success = await signUp(name.trim(), email.trim(), password, signupType);
      if (!success) {
        toast.error(t("toast.couldNotCreate"), { id: "auth-toast" });
        return;
      }
      if (signupType === "agent") {
        toast.success("Account created. Your agent application is pending review.", { id: "auth-toast" });
      } else {
        toast.success(t("toast.accountCreated"), { id: "auth-toast" });
      }
      router.push("/search");
      router.refresh();
    } catch {
      toast.error("We couldn’t create your account. Please try again.", { id: "auth-toast" });
    } finally {
      setSubmitting(false);
    }
  }

  const isAgent = signupType === "agent";

  return (
    <main className={`relative flex min-h-[calc(100vh-76px)] items-center justify-center overflow-hidden px-4 py-10 transition-colors duration-700 sm:px-6 ${isAgent ? "bg-[#edf2ec] text-[#26372c]" : "bg-[#edf2f7] text-[#172e43]"}`}>
      <motion.div animate={{ backgroundColor: isAgent ? "#dce8dc" : "#dce8f1" }} transition={{ duration: 0.7 }} className="pointer-events-none absolute -left-28 top-10 h-80 w-80 rounded-full blur-3xl opacity-80" />
      <motion.div animate={{ backgroundColor: isAgent ? "#e9e2d1" : "#d8e2ef" }} transition={{ duration: 0.7 }} className="pointer-events-none absolute -bottom-24 -right-20 h-96 w-96 rounded-full blur-3xl opacity-80" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-black/5 bg-white shadow-[0_30px_100px_-48px_rgba(20,40,55,.4)] md:grid-cols-[.95fr_1.05fr]">
        <motion.aside animate={{ background: isAgent ? "linear-gradient(145deg,#203b2c,#10271d)" : "linear-gradient(145deg,#173c59,#10283e)" }} transition={{ duration: 0.65 }} className="relative hidden min-h-[690px] flex-col justify-between overflow-hidden p-10 text-white md:flex">
          <div className="pointer-events-none absolute -right-24 top-28 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-10 top-44 h-52 w-52 rounded-full border border-white/10" />
          <div className="relative">
            <Link href="/" className="font-serif text-2xl font-semibold tracking-tight">GoDeels</Link>
            <AnimatePresence mode="wait">
              <motion.div key={signupType} initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -22 }} transition={{ duration: 0.28 }}>
                <p className="mt-20 text-xs font-bold uppercase tracking-[0.22em] text-white/65">{isAgent ? "For property professionals" : "Your property journey starts here"}</p>
                <h1 className="mt-5 max-w-sm font-serif text-5xl leading-[1.08]">{isAgent ? "Build your business. Find your next client." : "Find a place that feels like yours."}</h1>
                <p className="mt-5 max-w-sm text-sm leading-7 text-white/75">{isAgent ? "Create your account, apply for agent access and manage your property business after verification." : "Discover homes, save favourites, compare options and keep every property conversation organised."}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="relative border-t border-white/15 pt-5 text-xs text-white/55">{isAgent ? "Agent tools unlock after administrator approval." : "One account for your property journey."}</div>
        </motion.aside>

        <section className="p-6 sm:p-10 lg:p-12">
          <Link href="/" className="font-serif text-xl font-semibold text-[#254633] md:hidden">GoDeels</Link>
          <div className="mt-6 md:mt-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8b7047]">Get started with GoDeels</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#20392b] sm:text-4xl">Create your account</h2>
            <p className="mt-3 text-sm leading-6 text-[#788477]">Choose how you’ll use GoDeels. You can sign in through the same login page either way.</p>
          </div>

          <div className="mt-7 grid grid-cols-2 rounded-2xl bg-[#f0f2ef] p-1.5" role="tablist" aria-label="Account type">
            {(["customer", "agent"] as const).map((type) => (
              <button key={type} type="button" role="tab" aria-selected={signupType === type} onClick={() => setSignupType(type)} className={`relative rounded-xl px-3 py-3 text-sm font-semibold transition-colors duration-300 ${signupType === type ? "text-white" : "text-[#68766a] hover:text-[#26372c]"}`}>
                {signupType === type && <motion.span layoutId="signup-tab" className={`absolute inset-0 rounded-xl shadow-sm ${isAgent ? "bg-[#254633]" : "bg-[#173c59]"}`} transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span className="relative">{type === "customer" ? "Customer" : "Real Estate Agent"}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={signupType} initial={{ opacity: 0, x: 22 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -22 }} transition={{ duration: 0.22 }}>
              <div className={`mt-4 rounded-xl border p-3 text-xs leading-5 ${isAgent ? "border-[#d5e2d4] bg-[#f1f6ef] text-[#49634a]" : "border-[#d8e5ef] bg-[#f0f6fa] text-[#3e5d73]"}`}>
                {isAgent ? "Agent registration starts as a pending application. An administrator must approve it before you receive agent or CRM permissions." : "Create a customer account to explore properties, save favourites and contact agents."}
              </div>
            </motion.div>
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
            <button type="submit" disabled={submitting} className={`flex w-full items-center justify-center rounded-xl px-5 py-3.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${isAgent ? "bg-[#254633] hover:bg-[#365b42]" : "bg-[#173c59] hover:bg-[#245574]"}`}>{submitting ? "Creating account…" : isAgent ? "Apply as an agent" : t("auth.createAccountBtn")}</button>
          </form>

          <p className="mt-7 text-center text-sm text-[#788477]">Already have an account?{" "}<Link href="/signin" className="font-semibold text-[#456344] hover:underline">{t("auth.signInBtn")}</Link></p>
          <Link href="/" className="mt-8 inline-flex text-xs font-medium text-[#879187] hover:text-[#254633]">← Back to GoDeels</Link>
        </section>
      </div>
    </main>
  );
}
