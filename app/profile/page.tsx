"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/context/AuthContext";
import { supabase } from "@/lib/supabase";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoggedIn, logout } = useAuth();
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isLoggedIn) router.replace("/signin?redirect=%2Fprofile");
    else setName(user?.name ?? "");
  }, [isLoggedIn, router, user?.name]);

  async function saveProfile() {
    setSaving(true);
    setMessage("");
    const { error } = await supabase.auth.updateUser({ data: { name: name.trim() } });
    setSaving(false);
    if (error) setMessage(error.message);
    else setMessage("Profile updated.");
  }

  async function signOut() {
    await logout();
    router.replace("/");
  }

  if (!isLoggedIn) return <main className="min-h-screen bg-[#f6f4ee] p-10 text-[#26342b]">Redirecting to sign in…</main>;

  return (
    <main className="min-h-screen bg-[#f6f4ee] px-4 py-12 text-[#26342b] sm:px-8">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="text-xs font-semibold text-[#826a43] hover:underline">← GoDeels home</Link>
        <section className="mt-6 border border-[#e5dfd2] bg-white p-6 sm:p-8">
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#8b7047]">Your account</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#26382d]">My profile</h1>
          <p className="mt-2 text-sm text-[#73796f]">Manage your basic GoDeels account details.</p>
          {user?.role === "agent" || user?.role === "admin" ? (
            <a href="https://crm.godeels.com" className="mt-6 flex items-center justify-between bg-[#304b37] px-4 py-4 text-sm font-semibold text-white hover:bg-[#3e6047]">
              <span>{user.role === "admin" ? "Open admin dashboard" : "Open agent dashboard"}<small className="mt-1 block text-[11px] font-normal text-white/75">GoDeels business workspace</small></span><span aria-hidden="true">→</span>
            </a>
          ) : null}
          <div className="mt-7">
            <label className="block text-xs font-semibold text-[#687267]">Full name
              <input value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-3 text-sm text-[#26342b] outline-none focus:border-[#a99570]"/>
            </label>
            <div className="mt-5 text-xs font-semibold text-[#687267]">Email address</div>
            <div className="mt-2 border border-[#e4dfd4] bg-[#faf8f2] px-3 py-3 text-sm text-[#73796f]">{user?.email}</div>
            {message && <p role="status" className="mt-3 text-xs text-[#526b4d]">{message}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={saveProfile} disabled={saving || !name.trim()} className="bg-[#304b37] px-5 py-3 text-xs font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : "Save profile"}</button>
              <button onClick={signOut} className="border border-[#e5dfd2] px-5 py-3 text-xs font-semibold text-[#b94734]">Sign out</button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
