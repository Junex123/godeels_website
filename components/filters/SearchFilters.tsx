"use client";

import { useLanguage } from "@/components/context/LanguageContext";

type SearchFiltersProps = {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  sortOption: string;
  onSortOptionChange: (value: string) => void;
  budgetFilter: string;
  onBudgetFilterChange: (value: string) => void;
  bedroomFilter: string;
  onBedroomFilterChange: (value: string) => void;
  bathroomFilter: string;
  onBathroomFilterChange: (value: string) => void;
  verifiedOnly: boolean;
  onVerifiedOnlyChange: (value: boolean) => void;
  underpricedOnly: boolean;
  onUnderpricedOnlyChange: (value: boolean) => void;
};

export function SearchTopBar({
  searchTerm,
  onSearchTermChange,
  sortOption,
  onSortOptionChange,
  budgetFilter,
  onBudgetFilterChange,
}: Pick<
  SearchFiltersProps,
  | "searchTerm"
  | "onSearchTermChange"
  | "sortOption"
  | "onSortOptionChange"
  | "budgetFilter"
  | "onBudgetFilterChange"
>) {
  const { t } = useLanguage();

  return (
    <div className="mb-8 grid gap-4 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-4 md:grid-cols-4">
      <input
        type="text"
        aria-label={t("search.searchPlaceholder")}
        placeholder={t("search.searchPlaceholder")}
        value={searchTerm}
        onChange={(e) => onSearchTermChange(e.target.value)}
        className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 md:col-span-2"
      />

      <select
        value={budgetFilter}
        onChange={(e) => onBudgetFilterChange(e.target.value)}
        className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3 text-sm text-white outline-none"
      >
        <option value="any">{t("search.anyBudget")}</option>
        <option value="under-1300">{t("search.budgetUnder")}</option>
        <option value="1300-1700">{t("search.budget1")}</option>
        <option value="1700-plus">{t("search.budget2")}</option>
      </select>

      <select
        value={sortOption}
        onChange={(e) => onSortOptionChange(e.target.value)}
        className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3 text-sm text-white outline-none"
      >
        <option value="best-match">{t("search.sortBestMatch")}</option>
        <option value="low-price">{t("search.sortLow")}</option>
        <option value="high-price">{t("search.sortHigh")}</option>
      </select>
    </div>
  );
}

export function SearchSidebar({
  bedroomFilter,
  onBedroomFilterChange,
  bathroomFilter,
  onBathroomFilterChange,
  verifiedOnly,
  onVerifiedOnlyChange,
  underpricedOnly,
  onUnderpricedOnlyChange,
}: Pick<
  SearchFiltersProps,
  | "bedroomFilter"
  | "onBedroomFilterChange"
  | "bathroomFilter"
  | "onBathroomFilterChange"
  | "verifiedOnly"
  | "onVerifiedOnlyChange"
  | "underpricedOnly"
  | "onUnderpricedOnlyChange"
>) {
  const { t } = useLanguage();

  return (
    <aside className="glow-border h-fit rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 lg:sticky lg:top-24">
      <h2 className="text-lg font-semibold">{t("search.filters")}</h2>

      <div className="mt-6 space-y-6">
        <div>
          <label className="mb-2 block text-sm text-slate-400">
            {t("search.bedrooms")}
          </label>
          <select
            value={bedroomFilter}
            onChange={(e) => onBedroomFilterChange(e.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3 text-sm text-white outline-none"
          >
            <option value="any">{t("search.any")}</option>
            <option value="studio">{t("search.studio")}</option>
            <option value="1">{t("search.oneBedroom")}</option>
            <option value="2">{t("search.twoBedrooms")}</option>
            <option value="3+">{t("search.threePlusBedrooms")}</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-400">
            {t("search.bathrooms")}
          </label>
          <select
            value={bathroomFilter}
            onChange={(e) => onBathroomFilterChange(e.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3 text-sm text-white outline-none"
          >
            <option value="any">{t("search.any")}</option>
            <option value="1">{t("search.oneBathroom")}</option>
            <option value="2">{t("search.twoBathrooms")}</option>
            <option value="3+">{t("search.threePlusBathrooms")}</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-400">
            {t("search.listingStatus")}
          </label>
          <div className="space-y-3 text-sm text-slate-300">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="accent-cyan-400"
                checked={verifiedOnly}
                onChange={(e) => onVerifiedOnlyChange(e.target.checked)}
              />
              {t("search.verifiedOnly")}
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="accent-cyan-400"
                checked={underpricedOnly}
                onChange={(e) => onUnderpricedOnlyChange(e.target.checked)}
              />
              {t("search.underpricedOnly")}
            </label>
          </div>
        </div>
      </div>
    </aside>
  );
}
