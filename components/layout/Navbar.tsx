"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/context/AuthContext";
import { useLanguage } from "@/components/context/LanguageContext";
import HomeInMark from "@/components/ui/HomeInMark";

function LanguageToggle({ className = "" }: { className?: string }) {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      className={`flex items-center rounded-full border border-white/10 bg-white/5 p-0.5 text-xs font-medium backdrop-blur-xl ${className}`}
      role="group"
      aria-label="Language"
    >
      <button
        onClick={() => setLanguage("en")}
        className={`rounded-full px-2.5 py-1 transition ${
          language === "en"
            ? "bg-white/10 text-white"
            : "text-slate-400 hover:text-white"
        }`}
      >
        EN
      </button>
      <button
        onClick={() => setLanguage("fr")}
        className={`rounded-full px-2.5 py-1 transition ${
          language === "fr"
            ? "bg-white/10 text-white"
            : "text-slate-400 hover:text-white"
        }`}
      >
        FR
      </button>
    </div>
  );
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoggedIn, logout } = useAuth();
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  const LINKS = [
    { href: "/", label: t("nav.home") },
    { href: "/search", label: t("nav.search") },
    { href: "/saved", label: t("nav.saved") },
    { href: "/compare", label: t("nav.compare") },
    { href: "/my-listings", label: t("nav.myListings") },
    { href: "/inquiries", label: t("nav.inquiries") },
    { href: "/post-listing", label: t("nav.postListing") },
  ];

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-black/40 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight"
          onClick={() => setMenuOpen(false)}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 text-white shadow-[0_0_20px_-4px_rgba(139,92,246,0.8)]">
            <HomeInMark className="h-5 w-5" />
          </span>
          <span className="text-gradient">Home-in</span>
        </Link>

        <div className="hidden items-center gap-1 text-sm text-slate-300 lg:flex">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-2 transition ${
                  active
                    ? "bg-white/10 text-white"
                    : "hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-3 text-sm lg:flex">
          <LanguageToggle />

          {isLoggedIn ? (
            <>
              <span className="text-slate-400">
                {t("nav.greeting", { name: user?.name ?? "" })}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-slate-200 backdrop-blur-xl transition hover:border-pink-400/30 hover:text-white"
              >
                {t("nav.logout")}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/signin"
                className="rounded-full px-3 py-2 text-slate-300 transition hover:text-white"
              >
                {t("nav.signIn")}
              </Link>
              <Link
                href="/signup"
                className="btn-gradient rounded-full px-4 py-2 font-medium text-white transition hover:scale-[1.03]"
              >
                {t("nav.signUp")}
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageToggle />

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white backdrop-blur-xl"
          >
            <span className="relative block h-4 w-5">
              <span
                className={`absolute left-0 top-0 h-0.5 w-5 bg-white transition-transform ${
                  menuOpen ? "translate-y-[7px] rotate-45" : ""
                }`}
              />
              <span
                className={`absolute left-0 top-[7px] h-0.5 w-5 bg-white transition-opacity ${
                  menuOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 top-[14px] h-0.5 w-5 bg-white transition-transform ${
                  menuOpen ? "-translate-y-[7px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        className={`overflow-hidden border-t border-white/10 bg-black/60 backdrop-blur-2xl transition-[max-height] duration-300 ease-in-out lg:hidden ${
          menuOpen ? "max-h-[28rem]" : "max-h-0 border-t-0"
        }`}
      >
        <div className="flex flex-col gap-1 px-6 py-4 text-sm text-slate-300">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`rounded-xl px-3 py-3 transition ${
                pathname === link.href
                  ? "bg-white/10 text-white"
                  : "hover:bg-white/5 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}

          <div className="mt-2 border-t border-white/10 pt-3">
            {isLoggedIn ? (
              <div className="flex items-center justify-between px-3">
                <span className="text-slate-400">
                  {t("nav.greeting", { name: user?.name ?? "" })}
                </span>
                <button
                  onClick={handleLogout}
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-slate-200 backdrop-blur-xl"
                >
                  {t("nav.logout")}
                </button>
              </div>
            ) : (
              <div className="flex gap-3 px-3">
                <Link
                  href="/signin"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-center text-slate-200 backdrop-blur-xl"
                >
                  {t("nav.signIn")}
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="btn-gradient flex-1 rounded-full px-4 py-2 text-center font-medium text-white"
                >
                  {t("nav.signUp")}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
