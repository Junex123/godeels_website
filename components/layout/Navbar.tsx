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
      className={`flex items-center rounded-full border border-[#e8e3da] bg-white p-0.5 text-xs font-medium ${className}`}
      role="group"
      aria-label="Language"
    >
      <button
        onClick={() => setLanguage("en")}
        className={`rounded-full px-2.5 py-1 transition ${
          language === "en"
            ? "bg-[#ed634b] text-white"
            : "text-[#7b827f] hover:text-[#ed634b]"
        }`}
      >
        EN
      </button>
      <button
        onClick={() => setLanguage("fr")}
        className={`rounded-full px-2.5 py-1 transition ${
          language === "fr"
            ? "bg-[#ed634b] text-white"
            : "text-[#7b827f] hover:text-[#ed634b]"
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
  const crmUrl = process.env.NEXT_PUBLIC_CRM_URL || "https://crm.godeels.com";

  const LINKS = [
    { href: "/", label: t("nav.home") },
    { href: "/search", label: t("nav.search") },
    { href: "/saved", label: t("nav.saved") },
    { href: "/compare", label: t("nav.compare") },
    { href: "/affordability", label: "Affordability" },
    { href: "/market-insights", label: "Market insights" },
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
    <nav className="sticky top-0 z-50 border-b border-[#e8e3da] bg-[#fffefa]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight"
          onClick={() => setMenuOpen(false)}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ed634b] text-white shadow-[0_8px_22px_-8px_rgba(237,99,75,.8)]">
            <HomeInMark className="h-5 w-5" />
          </span>
          <span className="font-sans font-black tracking-[-.06em] text-[#172027]">GoDeels</span>
        </Link>

        <div className="hidden items-center gap-1 text-sm text-[#59615f] lg:flex">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-2 transition ${
                  active
                    ? "bg-[#f9e8e3] text-[#b94734]"
                    : "hover:bg-[#f8eee9] hover:text-[#d6533d]"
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
            <div className="relative group">
              <button type="button" aria-haspopup="true" className="rounded-full border border-[#e5e0d7] bg-white px-4 py-2 text-[#505b5d] transition hover:border-[#edb0a4] hover:text-[#d6533d]">
                {user?.name ?? "Account"} <span aria-hidden="true">⌄</span>
              </button>
              <div className="invisible absolute right-0 top-full z-50 mt-2 w-56 translate-y-1 border border-[#e8e3da] bg-white p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                <div className="border-b border-[#eee9df] px-3 py-2">
                  <p className="text-sm font-semibold text-[#29382e]">{user?.name}</p>
                  <p className="truncate text-[11px] text-[#858a80]">{user?.email}</p>
                </div>
                {user?.role === "admin" || user?.role === "agent" ? (
                  <a href={crmUrl} className="mt-1 block rounded-lg bg-[#f4f0e7] px-3 py-2.5 text-sm font-semibold text-[#304b37] hover:bg-[#eae4d7]">
                    {user.role === "admin" ? "Admin dashboard" : "Agent dashboard"} →
                  </a>
                ) : (
                  <Link href="/profile" className="mt-1 block rounded-lg px-3 py-2.5 text-sm text-[#505b5d] hover:bg-[#f8f5ee]">
                    My profile
                  </Link>
                )}
                <button onClick={handleLogout} className="mt-1 w-full rounded-lg px-3 py-2.5 text-left text-sm text-[#b94734] hover:bg-[#fdf0ec]">
                  {t("nav.logout")}
                </button>
              </div>
            </div>
          ) : (
            <>
              <Link
                href="/signin"
                className="rounded-full px-3 py-2 text-[#69716f] transition hover:text-[#ed634b]"
              >
                {t("nav.signIn")}
              </Link>
              <Link
                href="/signup"
                className="btn-gradient rounded-full bg-[#172027] px-4 py-2 font-medium text-white transition hover:bg-[#ed634b]"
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
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e5e0d7] bg-white text-[#254633]"
          >
            <span className="relative block h-4 w-5">
              <span
                className={`absolute left-0 top-0 h-0.5 w-5 bg-[#172027] transition-transform ${
                  menuOpen ? "translate-y-[7px] rotate-45" : ""
                }`}
              />
              <span
                className={`absolute left-0 top-[7px] h-0.5 w-5 bg-[#172027] transition-opacity ${
                  menuOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 top-[14px] h-0.5 w-5 bg-[#172027] transition-transform ${
                  menuOpen ? "-translate-y-[7px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        className={`overflow-hidden border-t border-[#e8e3da] bg-[#fffefa] backdrop-blur-2xl transition-[max-height] duration-300 ease-in-out lg:hidden ${
          menuOpen ? "max-h-[28rem]" : "max-h-0 border-t-0"
        }`}
      >
        <div className="flex flex-col gap-1 px-6 py-4 text-sm text-[#59615f]">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`rounded-xl px-3 py-3 transition ${
                pathname === link.href
                  ? "bg-[#f9e8e3] text-[#b94734]"
                  : "hover:bg-[#f8eee9] hover:text-[#d6533d]"
              }`}
            >
              {link.label}
            </Link>
          ))}

          <div className="mt-2 border-t border-[#e8e3da] pt-3">
            {isLoggedIn ? (
              <div className="space-y-2 px-3">
                <div className="text-xs text-[#858a80]">{user?.name} · {user?.role ?? "user"}</div>
                {user?.role === "admin" || user?.role === "agent" ? (
                  <a href={crmUrl} className="block rounded-xl bg-[#304b37] px-4 py-3 text-center text-sm font-semibold text-white">
                    {user.role === "admin" ? "Open admin dashboard" : "Open agent dashboard"} →
                  </a>
                ) : (
                  <Link href="/profile" onClick={() => setMenuOpen(false)} className="block rounded-xl border border-[#e5e0d7] bg-white px-4 py-3 text-center text-sm text-[#505b5d]">My profile</Link>
                )}
                <button onClick={handleLogout} className="w-full rounded-xl border border-[#e5e0d7] bg-white px-4 py-3 text-sm text-[#b94734]">{t("nav.logout")}</button>
              </div>
            ) : (
              <div className="flex gap-3 px-3">
                <Link
                  href="/signin"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-full border border-[#e5e0d7] bg-white px-4 py-2 text-center text-[#505b5d]"
                >
                  {t("nav.signIn")}
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="btn-gradient flex-1 rounded-full bg-[#172027] px-4 py-2 text-center font-medium text-white"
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
