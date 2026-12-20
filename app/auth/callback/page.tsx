"use client";

import { useLanguage } from "@/components/context/LanguageContext";

export default function AuthCallbackPage() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen px-6 py-12 text-white">
      <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 text-center">
        <h1 className="text-3xl font-bold text-gradient">{t("authCallback.title")}</h1>
        <p className="mt-3 text-slate-400">{t("authCallback.subtitle")}</p>
      </div>
    </main>
  );
}
