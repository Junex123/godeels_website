"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { useLanguage } from "@/components/context/LanguageContext";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay: i * 0.08,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  }),
};

export default function HomePage() {
  const { t } = useLanguage();

  const FEATURES = [
    { icon: "🧠", title: t("home.feature1Title"), description: t("home.feature1Desc") },
    { icon: "🗺️", title: t("home.feature2Title"), description: t("home.feature2Desc") },
    { icon: "💬", title: t("home.feature3Title"), description: t("home.feature3Desc") },
    { icon: "⚖️", title: t("home.feature4Title"), description: t("home.feature4Desc") },
  ];

  const STATS = [
    { value: "2,400+", label: t("home.statListings") },
    { value: "94%", label: t("home.statMatch") },
    { value: "3.2x", label: t("home.statFaster") },
  ];

  return (
    <main className="min-h-screen overflow-hidden text-white">
      <section className="mx-auto flex max-w-7xl flex-col items-center justify-center px-6 pb-20 pt-28 text-center sm:pt-36">
        <motion.p
          initial="hidden"
          animate="show"
          variants={fadeUp}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1.5 text-sm text-cyan-200"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-pulse-glow" />
          {t("home.badge")}
        </motion.p>

        <motion.h1
          initial="hidden"
          animate="show"
          custom={1}
          variants={fadeUp}
          className="max-w-4xl text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl"
        >
          {t("home.titleLine1")}{" "}
          <span className="text-gradient">{t("home.titleLine2")}</span>
        </motion.h1>

        <motion.p
          initial="hidden"
          animate="show"
          custom={2}
          variants={fadeUp}
          className="mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg"
        >
          {t("home.subtitle")}
        </motion.p>

        <motion.div
          initial="hidden"
          animate="show"
          custom={3}
          variants={fadeUp}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            href="/search"
            className="btn-gradient rounded-2xl px-6 py-3.5 text-sm font-semibold text-white transition hover:scale-105"
          >
            {t("home.ctaSearch")}
          </Link>

          <Link
            href="/search"
            className="rounded-2xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xl transition hover:bg-white/10"
          >
            {t("home.ctaView")}
          </Link>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          custom={4}
          variants={fadeUp}
          className="mt-16 grid w-full max-w-2xl grid-cols-3 gap-4 border-t border-white/10 pt-8"
        >
          {STATS.map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl font-bold text-gradient sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                {stat.label}
              </p>
            </div>
          ))}
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-12 max-w-xl text-center"
        >
          <h2 className="text-3xl font-bold sm:text-4xl">
            {t("home.featuresTitle")}
          </h2>
          <p className="mt-3 text-slate-400">{t("home.featuresSubtitle")}</p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="glow-border group rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition hover:-translate-y-1"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-400/20 text-xl">
                {feature.icon}
              </div>
              <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="glow-border relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/5 p-10 text-center backdrop-blur-xl sm:p-16"
        >
          <h2 className="text-3xl font-bold sm:text-4xl">{t("home.ctaTitle")}</h2>
          <p className="mx-auto mt-4 max-w-xl text-slate-400">
            {t("home.ctaSubtitle")}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/search"
              className="btn-gradient rounded-2xl px-6 py-3.5 text-sm font-semibold text-white transition hover:scale-105"
            >
              {t("home.ctaBrowse")}
            </Link>
            <Link
              href="/post-listing"
              className="rounded-2xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xl transition hover:bg-white/10"
            >
              {t("home.ctaPost")}
            </Link>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
