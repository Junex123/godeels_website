"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAuth } from "@/components/context/AuthContext";
import { useLanguage } from "@/components/context/LanguageContext";
import { createListing } from "@/lib/supabase-listings";
import AddressSearch from "@/components/map/AddressSearch";

export default function PostListingPage() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const { t } = useLanguage();

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [description, setDescription] = useState("");
  const [furnishing, setFurnishing] = useState("fully furnished");

  const [hotWaterIncluded, setHotWaterIncluded] = useState(false);
  const [wifiIncluded, setWifiIncluded] = useState(false);
  const [parkingIncluded, setParkingIncluded] = useState(false);
  const [electricityIncluded, setElectricityIncluded] = useState(false);

  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  if (!isLoggedIn) {
    return (
      <main className="min-h-screen bg-[#f7f8f4] px-4 py-10 text-[#26372c] sm:px-6 sm:py-14">
        <div className="mx-auto max-w-xl rounded-2xl border border-[#e3e9df] bg-white p-8 text-center shadow-sm">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#20392b] sm:text-4xl">{t("postListing.title")}</h1>
          <p className="mt-4 text-sm leading-6 text-[#788477]">{t("postListing.pleaseSignIn")}</p>
        </div>
      </main>
    );
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    try {
      setUploading(true);

      const uploadedUrls = await Promise.all(
        files.map(async (file) => {
          const { uploadListingImage } = await import(
            "@/lib/supabase-storage"
          );

          return uploadListingImage(file);
        })
      );

      setImages((prev) => [...prev, ...uploadedUrls]);
    } catch (error) {
      console.error(error);
      toast.error(t("toast.uploadFailed"));
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (
      !title ||
      !price ||
      !city ||
      !address ||
      !bedrooms ||
      !bathrooms ||
      !latitude ||
      !longitude
    ) {
      toast.error(t("toast.fillRequiredAddress"), {
        id: "post-listing-toast",
      });
      return;
    }

    try {
      await createListing({
        title,
        description: `
${description}

Furnishing: ${furnishing}

Amenities:
${hotWaterIncluded ? "• Hot Water Included\n" : ""}
${wifiIncluded ? "• WiFi Included\n" : ""}
${parkingIncluded ? "• Parking Included\n" : ""}
${electricityIncluded ? "• Electricity Included\n" : ""}
`,
        price: Number(price),
        city,
        neighborhood: address,
        bedrooms: Number(bedrooms),
        bathrooms: Number(bathrooms),
        sqft: 0,

        image:
          images[0] ||
          "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85",

        images,
        source: "GoDeels CRM",
        verified: false,
        ai_match_score: 90,
        price_insight: "fair",
        latitude,
        longitude,
      });

      toast.success(t("toast.listingPosted"), {
        id: "post-listing-toast",
      });

      router.push("/search");
    } catch (error) {
      console.error(error);
      toast.error(t("toast.postFailed"), {
        id: "post-listing-toast",
      });
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8f4] px-4 py-10 text-[#26372c] sm:px-6 sm:py-14">
      <div className="mx-auto max-w-4xl rounded-2xl border border-[#e3e9df] bg-white p-6 shadow-[0_18px_55px_-42px_rgba(31,55,39,.35)] sm:p-9">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#20392b] sm:text-4xl">{t("postListing.formTitle")}</h1>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <input
            type="text"
            placeholder={t("postListing.titlePlaceholder")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-[#dfe6dc] bg-[#fffefa] px-4 py-3 text-sm text-[#344538] outline-none placeholder:text-[#9aa49a] focus:border-[#8da184] focus:ring-2 focus:ring-[#edf3e9]"
          />

          <textarea
            placeholder={t("postListing.descriptionPlaceholder")}
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-[#dfe6dc] bg-[#fffefa] px-4 py-3 text-sm text-[#344538] outline-none placeholder:text-[#9aa49a] focus:border-[#8da184] focus:ring-2 focus:ring-[#edf3e9]"
          />

          <div className="grid gap-4 md:grid-cols-2">
            <input
              type="number"
              placeholder={t("postListing.price")}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3"
            />

            <input
              type="text"
              placeholder={t("postListing.city")}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3"
            />

            <div className="space-y-3 md:col-span-2">
              <label className="text-sm font-medium text-[#526252]">
                {t("postListing.propertyAddress")}
              </label>

              <AddressSearch
  value={address}
  onChange={(value) => {
    setAddress(value);
  }}
  onSelect={(selectedAddress, lat, lng) => {
    setAddress(selectedAddress);
    setLatitude(lat);
    setLongitude(lng);
  }}
/>

              {latitude && longitude && (
                <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-[#54704f]">
                  {t("postListing.locationSelected")}
                  <br />
                  Lat: {latitude.toFixed(5)}
                  <br />
                  Lng: {longitude.toFixed(5)}
                </div>
              )}
            </div>

            <input
              type="number"
              placeholder={t("postListing.bedrooms")}
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3"
            />

            <input
              type="number"
              placeholder={t("postListing.bathrooms")}
              value={bathrooms}
              onChange={(e) => setBathrooms(e.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3"
            />

            <select
              value={furnishing}
              onChange={(e) => setFurnishing(e.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 py-3"
            >
              <option value="fully furnished">{t("postListing.fullyFurnished")}</option>
              <option value="semi furnished">{t("postListing.semiFurnished")}</option>
              <option value="not furnished">{t("postListing.notFurnished")}</option>
            </select>
          </div>

          <div className="space-y-3 rounded-xl border border-[#e3e9df] bg-[#f8faf6] p-4">
            <h3 className="text-sm font-semibold text-[#344538]">
              {t("postListing.includedAmenities")}
            </h3>

            <label className="flex items-center gap-3 text-sm text-[#687568]">
              <input
                type="checkbox"
                checked={hotWaterIncluded}
                onChange={(e) => setHotWaterIncluded(e.target.checked)}
              />
              {t("postListing.hotWater")}
            </label>

            <label className="flex items-center gap-3 text-sm text-[#687568]">
              <input
                type="checkbox"
                checked={wifiIncluded}
                onChange={(e) => setWifiIncluded(e.target.checked)}
              />
              {t("postListing.wifi")}
            </label>

            <label className="flex items-center gap-3 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={parkingIncluded}
                onChange={(e) => setParkingIncluded(e.target.checked)}
              />
              {t("postListing.parking")}
            </label>

            <label className="flex items-center gap-3 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={electricityIncluded}
                onChange={(e) => setElectricityIncluded(e.target.checked)}
              />
              {t("postListing.electricity")}
            </label>
          </div>

          <div>
            <label className="mb-3 block text-sm text-slate-300">
              {t("postListing.uploadImages")}
            </label>

            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              className="block w-full rounded-xl border border-[#dfe6dc] bg-[#fffefa] p-3 text-sm text-[#687568] file:mr-4 file:rounded-lg file:border-0 file:bg-[#edf3e9] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#365b42]"
            />

            {uploading && (
              <p className="mt-3 text-sm text-[#54704f]">
                {t("postListing.uploading")}
              </p>
            )}

            {images.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {images.map((img, index) => (
                  <img
                    key={index}
                    src={img}
                    alt="Uploaded"
                    className="h-24 w-full rounded-xl border border-[#e3e9df] object-cover"
                  />
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="rounded-xl bg-[#254633] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#365b42] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {t("postListing.submitBtn")}
          </button>
        </form>
      </div>
    </main>
  );
}
