"use client";

import { useLanguage } from "@/components/context/LanguageContext";

export default function DeleteListingModal({
  isOpen,
  listingTitle,
  isDeleting,
  onClose,
  onConfirm,
}: {
  isOpen: boolean;
  listingTitle: string;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl glow-border border border-white/10 bg-slate-950/80 backdrop-blur-2xl p-6 text-white shadow-2xl">
        <h2 className="text-2xl font-semibold">{t("delete.title")}</h2>

        <p className="mt-4 text-sm leading-6 text-slate-300">
          {t("delete.confirm", { title: listingTitle })}
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
          >
            {t("delete.cancel")}
          </button>

          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-2xl border border-red-400/30 bg-red-400/10 px-4 py-2 text-sm text-red-300 transition hover:bg-red-400/20 disabled:opacity-50"
          >
            {isDeleting ? t("delete.deleting") : t("delete.deleteBtn")}
          </button>
        </div>
      </div>
    </div>
  );
}
