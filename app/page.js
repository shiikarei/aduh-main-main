"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  CalendarDays,
  ChevronDown,
  Compass,
  House,
  LoaderCircle,
  MapPin,
  Sparkles,
  Store,
  Users,
  Utensils,
  WalletCards,
  X,
} from "lucide-react";
import { VILLAGES, FEED } from "@/lib/data";
import ScrollReveal from "@/components/ScrollReveal";
import CountUp from "@/components/CountUp";
import MotionGrid from "@/components/MotionGrid";

const MAX_GUESTS = 500;

const FILTERS = {
  Semua: null,
  Homestay: (place) => place.cat === "Homestay",
  "Local Guide": (place) => place.cat === "Guide",
  "UMKM Kuliner": (place) =>
    place.cat === "UMKM" &&
    place.tags.some((tag) => tag.toLowerCase().includes("kuliner")),
  UMKM: (place) => place.cat === "UMKM",
};

// Metode pembayaran yang didukung (tanpa PayLater)
const PAYMENT_BADGES = [
  { label: "QRIS", className: "border-[#0B5560]/25 bg-[#0B5560]/5 text-[#0B5560]" },
  { label: "BCA", className: "border-blue-700/20 bg-blue-50 text-blue-800" },
  { label: "Mandiri", className: "border-amber-600/25 bg-amber-50 text-amber-800" },
  { label: "BNI", className: "border-orange-600/20 bg-orange-50 text-orange-700" },
  { label: "BRI", className: "border-sky-700/20 bg-sky-50 text-sky-800" },
  { label: "GoPay", className: "border-cyan-700/20 bg-cyan-50 text-cyan-800" },
  { label: "OVO", className: "border-purple-700/20 bg-purple-50 text-purple-800" },
  { label: "DANA", className: "border-sky-600/20 bg-sky-50 text-sky-700" },
  { label: "Visa / Mastercard", className: "border-slate-300 bg-slate-50 text-slate-700" },
];

function formatThousands(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function formatRupiah(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return "Rp 0";
  return `Rp ${Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDurationDays(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  const [sy, sm, sd] = startDate.split("-").map(Number);
  const [ey, em, ed] = endDate.split("-").map(Number);
  const diff = Math.round(
    (Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd)) / 86400000
  );
  return Math.max(1, diff + 1);
}

function getPlaceIcon(place) {
  if (place.cat === "Homestay") return House;
  if (place.cat === "Guide") return Compass;
  if (place.tags?.some((tag) => tag.toLowerCase().includes("kuliner"))) return Utensils;
  return Store;
}

export default function Dashboard() {
  const router = useRouter();
  const searchBoxRef = useRef(null);

  const [filter, setFilter] = useState("Semua");
  const [selectedVillage, setSelectedVillage] = useState(null);
  const [query, setQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const [people, setPeople] = useState("25");
  const [today, setToday] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [budget, setBudget] = useState("20000000");
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const startStr = toDateInputValue(now);
    setToday(startStr);
    setStartDate(startStr);
    setEndDate(toDateInputValue(tomorrow));
  }, []);

  // Tutup dropdown saat klik di luar atau tekan Esc
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setIsDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const days = useMemo(
    () => getDurationDays(startDate, endDate),
    [startDate, endDate]
  );
  const nights = days > 1 ? days - 1 : 0;
  const budgetValue = Number(budget) || 0;
  const peopleValue = Number(people) || 0;
  const isOverCapacity = peopleValue > MAX_GUESTS;
  const perNightEstimate = nights > 0 ? Math.round(budgetValue / nights) : budgetValue;
  const perPersonEstimate = peopleValue > 0 ? Math.round(budgetValue / peopleValue) : 0;

  const handleStartDateChange = (value) => {
    setStartDate(value);
    if (endDate && value && value > endDate) {
      setEndDate(value);
    }
  };

  const handlePeopleChange = (value) => {
    const digits = value.replace(/\D/g, "");
    setPeople(digits);
  };

  const handleBudgetChange = (value) => {
    const digits = value.replace(/\D/g, "");
    setBudget(digits);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((current) => (current + 1) % VILLAGES.length);
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const list = useMemo(
    () =>
      FEED.filter(
        (place) =>
          (!FILTERS[filter] || FILTERS[filter](place)) &&
          (!selectedVillage || place.villageId === selectedVillage) &&
          (
            place.name +
            place.cat +
            place.tags.join(" ") +
            place.area +
            (VILLAGES.find((village) => village.id === place.villageId)?.name || "")
          )
            .toLowerCase()
            .includes(query.toLowerCase())
      ),
    [filter, query, selectedVillage]
  );

  // Data untuk dropdown pencarian
  const dropdownVillages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return VILLAGES;
    return VILLAGES.filter((village) =>
      `${village.name} ${village.area}`.toLowerCase().includes(q)
    );
  }, [query]);

  const dropdownPlaces = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = !q
      ? FEED
      : FEED.filter((place) =>
          `${place.name} ${place.cat} ${place.tags.join(" ")} ${place.area}`
            .toLowerCase()
            .includes(q)
        );
    return base.slice(0, 6);
  }, [query]);

  const hasActiveFilter = Boolean(query.trim() || selectedVillage || filter !== "Semua");

  const metrics = [
    { value: FEED.length, suffix: "", label: "Tempat lokal", color: "text-[#0B5560]" },
    {
      value: FEED.filter((place) => place.cat === "Guide").length,
      suffix: "",
      label: "Guide lokal",
      color: "text-terracotta",
    },
    {
      value: Math.round(
        (FEED.filter((place) => place.verified).length / FEED.length) * 100
      ),
      suffix: "%",
      label: "Listing demo terkurasi",
      color: "text-[#2E7A74]",
    },
  ];

  const categories = [
    { label: "Homestay", icon: House, filter: "Homestay" },
    { label: "Kuliner", icon: Utensils, filter: "UMKM Kuliner" },
    { label: "Guide", icon: Compass, filter: "Local Guide" },
    { label: "UMKM", icon: Store, filter: "UMKM" },
  ];

  const activeVillage = VILLAGES[heroIndex];

  const scrollToCatalog = () => {
    document
      .getElementById("catalog")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetFilters = () => {
    setFilter("Semua");
    setSelectedVillage(null);
    setQuery("");
  };

  const selectVillage = (villageId) => {
    setSelectedVillage((current) => (current === villageId ? null : villageId));
    scrollToCatalog();
  };

  const handleSelectDropdownVillage = (village) => {
    setQuery("");
    setSelectedVillage(village.id);
    setIsDropdownOpen(false);
    scrollToCatalog();
  };

  const handleSelectDropdownPlace = (place) => {
    setIsDropdownOpen(false);
    router.push(`/place/${place.id}`);
  };

  const findPackages = (event) => {
    event.preventDefault();
    if (isOverCapacity || peopleValue < 1 || budgetValue < 100000) return;

    const params = new URLSearchParams({
      people: String(peopleValue),
      days: String(days),
      nights: String(nights),
      budget: String(budgetValue),
      startDate,
      endDate,
    });
    const destination = `/hasil-paket?${params.toString()}`;
    setIsSearching(true);
    window.setTimeout(() => router.push(destination), 700);
  };

  return (
    <main className="soft-mesh min-h-dvh w-full max-w-full overflow-x-clip pb-40 font-sans text-ink lg:pb-20">
      {/* HERO FULL-WIDTH (FOTO BERSIH TANPA MASKOT) + KARTU MENGAMBANG */}
      <section className="relative w-full">
        {/* Banner Foto Full Width */}
        <div className="relative z-0 h-[380px] w-full overflow-hidden bg-[#0B5560] sm:h-[440px] lg:h-[490px]">
          <AnimatePresence mode="sync">
            <motion.img
              key={activeVillage.id}
              layoutId={`village-image-${activeVillage.id}`}
              src={activeVillage.img}
              alt={activeVillage.name}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>

          {/* Gradasi tosca #0B5560 — pekat di kiri, memudar bening di kanan */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B5560]/90 via-[#0B5560]/45 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B5560]/45 via-transparent to-[#0B5560]/15" />

          {/* Maskot Besar Setengah Badan (seperti tampilan awal) */}
          <img
            src="/maskot.png"
            alt="Maskot Samasta AI"
            className="pointer-events-none absolute z-10 hidden w-auto max-w-none translate-x-1/2 select-none drop-shadow-[0_14px_28px_rgba(0,0,0,0.3)] md:-top-[125px] md:right-[14%] md:block md:h-[760px] lg:-top-[175px] lg:right-[18%] lg:h-[1000px] xl:-top-[215px] xl:right-[21%] xl:h-[1200px]"
          />

          {/* Info Desa di bagian atas hero */}
          <div className="relative z-20 mx-auto flex h-full w-full max-w-6xl flex-col justify-end px-5 pb-36 sm:px-6 sm:pb-44 lg:px-8 lg:pb-52">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeVillage.name}
                initial={{ opacity: 0, y: 8, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-md text-oat lg:max-w-lg"
              >
                <p className="inline-flex items-center rounded-full border border-white/20 bg-[#0B5560]/35 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F0D69F] backdrop-blur-sm">
                  {activeVillage.area}
                </p>
                <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                  {activeVillage.name}
                </h1>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-white/85 sm:text-sm">
                  Temukan pengalaman lokal, cerita warga, dan paket perjalanan desa yang terkurasi.
                </p>
                <Link
                  href={`/village/${activeVillage.id}`}
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-ivory/95 px-5 text-xs font-bold text-[#0B5560] shadow-md transition hover:-translate-y-0.5 hover:bg-white"
                >
                  <Sparkles size={14} className="text-gold" />
                  Lihat desa
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Kartu Putih Mengambang — tetap z-30 agar dropdown di atas konten bawah */}
        <div className="relative z-30 mx-auto -mt-24 w-full max-w-6xl px-4 sm:-mt-28 sm:px-6 lg:-mt-32 lg:px-8">
          <div className="w-full rounded-2xl border border-[#0B5560]/10 bg-white p-4 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.18)] sm:p-6">
            {/* Baris Judul Ringkas + Harga Inline Ber-underline */}
            <div>
              <h2 className="text-base font-normal leading-relaxed tracking-tight text-ink sm:text-xl lg:text-[22px]">
                Rencanakan perjalanan rombongan ke{" "}
                <span className="font-medium">{activeVillage.name}</span>{" "}
                mulai dari{" "}
                <span className="whitespace-nowrap font-semibold text-[#0B5560] underline decoration-[#967c46] decoration-2 underline-offset-[5px] tabular-nums">
                  {formatRupiah(budgetValue)}
                </span>
              </h2>
            </div>

            {/* Baris Info Ringkas & Estimasi Harga Multi-Malam */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-ink/65 sm:gap-x-4">
              <span>Perjalanan rombongan</span>
              <span className="text-[#0B5560]/25">•</span>
              <span>
                {peopleValue || 0} Tamu ·{" "}
                {days > 0
                  ? `${days} Hari${nights > 0 ? ` ${nights} Malam` : " (pulang hari)"}`
                  : "Pilih tanggal"}
              </span>
              {nights > 1 && budgetValue > 0 && (
                <>
                  <span className="text-[#0B5560]/25">•</span>
                  <span className="font-semibold text-[#0B5560] tabular-nums">
                    ± {formatRupiah(perNightEstimate)}/malam
                    {peopleValue > 0 && ` (${formatRupiah(perPersonEstimate)}/orang)`}
                  </span>
                </>
              )}
              <span className="text-[#0B5560]/25">•</span>
              <Link
                href="/chat"
                className="font-semibold text-[#0B5560] transition hover:underline"
              >
                Rencanakan dengan AI
              </Link>
            </div>

            {/* Form 2 Baris Sejajar 3 Kolom */}
            <form
              onSubmit={findPackages}
              className="mt-3.5 grid min-w-0 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-3"
            >
              {/* Baris 1, Kolom 1: Cari desa / kuliner + Dropdown Data Dummy */}
              <div
                ref={searchBoxRef}
                className="relative min-w-0 sm:col-span-2 lg:col-span-1"
              >
                <label
                  className={`flex h-[54px] min-w-0 cursor-text flex-col justify-center rounded-xl border bg-white px-3.5 transition ${
                    isDropdownOpen
                      ? "border-[#0B5560] ring-2 ring-[#0B5560]/15"
                      : "border-[#0B5560]/15 focus-within:border-[#0B5560] focus-within:ring-2 focus-within:ring-[#0B5560]/15"
                  }`}
                >
                  <span className="text-[11px] font-medium text-ink/60">
                    Cari desa atau kuliner
                  </span>
                  <span className="mt-0.5 flex min-w-0 items-center gap-2">
                    <House
                      size={16}
                      strokeWidth={1.75}
                      className="shrink-0 text-[#0B5560]"
                      aria-hidden="true"
                    />
                    <input
                      value={query}
                      onFocus={() => setIsDropdownOpen(true)}
                      onClick={() => setIsDropdownOpen(true)}
                      onChange={(event) => {
                        setQuery(event.target.value);
                        setIsDropdownOpen(true);
                      }}
                      placeholder="Pilih desa, homestay, kuliner..."
                      className="w-full min-w-0 bg-transparent text-sm font-medium text-ink outline-none placeholder:font-normal placeholder:text-ink/35"
                      aria-label="Cari desa, homestay, atau kuliner"
                      aria-expanded={isDropdownOpen}
                      aria-haspopup="listbox"
                    />
                    {query ? (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.preventDefault();
                          setQuery("");
                        }}
                        aria-label="Hapus kata kunci"
                        className="shrink-0 rounded-full p-0.5 text-ink/40 hover:bg-black/5 hover:text-ink"
                      >
                        <X size={14} />
                      </button>
                    ) : (
                      <ChevronDown
                        size={15}
                        className={`shrink-0 text-ink/40 transition-transform ${
                          isDropdownOpen ? "rotate-180 text-[#0B5560]" : ""
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </label>

                {/* Dropdown Hasil Pencarian (tanpa terpotong overflow-hidden) */}
                {isDropdownOpen && (
                  <div
                    role="listbox"
                    aria-label="Rekomendasi desa dan tempat"
                    className="absolute left-0 top-full z-50 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-[#0B5560]/15 bg-white shadow-[0_18px_40px_-10px_rgba(11,85,96,0.28)] sm:w-[360px]"
                  >
                    {dropdownVillages.length === 0 && dropdownPlaces.length === 0 ? (
                      <p className="px-4 py-5 text-center text-xs text-ink/50">
                        Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;.
                      </p>
                    ) : (
                      <>
                        {dropdownVillages.length > 0 && (
                          <div>
                            <p className="sticky top-0 border-b border-[#0B5560]/10 bg-slate-50 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#0B5560]">
                              Desa Populer
                            </p>
                            {dropdownVillages.map((village) => (
                              <button
                                key={village.id}
                                type="button"
                                role="option"
                                onClick={() => handleSelectDropdownVillage(village)}
                                className="flex w-full items-center gap-3 border-b border-slate-100 px-3.5 py-2.5 text-left transition hover:bg-[#0B5560]/5"
                              >
                                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#0B5560]/10 text-[#0B5560]">
                                  <MapPin size={15} />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-xs font-semibold text-ink sm:text-sm">
                                    {village.name}
                                  </span>
                                  <span className="block truncate text-[11px] text-ink/50">
                                    {village.area}
                                  </span>
                                </span>
                              </button>
                            ))}
                          </div>
                        )}

                        {dropdownPlaces.length > 0 && (
                          <div>
                            <p className="sticky top-0 border-y border-[#0B5560]/10 bg-slate-50 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#0B5560]">
                              Homestay, Kuliner & Guide
                            </p>
                            {dropdownPlaces.map((place) => {
                              const Icon = getPlaceIcon(place);
                              return (
                                <button
                                  key={place.id}
                                  type="button"
                                  role="option"
                                  onClick={() => handleSelectDropdownPlace(place)}
                                  className="flex w-full items-center gap-3 border-b border-slate-100 px-3.5 py-2.5 text-left transition last:border-b-0 hover:bg-[#0B5560]/5"
                                >
                                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#967c46]/10 text-[#967c46]">
                                    <Icon size={15} />
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="block truncate text-xs font-semibold text-ink sm:text-sm">
                                      {place.name}
                                    </span>
                                    <span className="block truncate text-[11px] text-ink/50">
                                      {place.cat} · {place.area}
                                    </span>
                                  </span>
                                  <span className="shrink-0 text-[11px] font-bold text-[#0B5560]">
                                    {place.price}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setIsDropdownOpen(false);
                            scrollToCatalog();
                          }}
                          className="sticky bottom-0 flex w-full items-center justify-center gap-1.5 border-t border-[#0B5560]/10 bg-ivory px-3.5 py-2.5 text-xs font-bold text-[#0B5560] transition hover:bg-[#0B5560]/10"
                        >
                          <span>Lihat {list.length} hasil di katalog bawah</span>
                          <ArrowDown size={13} />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Baris 1, Kolom 2: Tanggal berangkat */}
              <label className="flex h-[54px] min-w-0 flex-col justify-center overflow-hidden rounded-xl border border-[#0B5560]/15 bg-white px-3.5 transition focus-within:border-[#0B5560] focus-within:ring-2 focus-within:ring-[#0B5560]/15">
                <span className="text-[11px] font-medium text-ink/60">
                  Tanggal berangkat
                </span>
                <span className="mt-0.5 flex min-w-0 items-center gap-2">
                  <CalendarDays
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 text-[#0B5560]"
                    aria-hidden="true"
                  />
                  <input
                    type="date"
                    required
                    min={today || undefined}
                    value={startDate}
                    onChange={(event) => handleStartDateChange(event.target.value)}
                    className="w-full min-w-0 bg-transparent text-sm font-semibold text-ink outline-none [color-scheme:light] [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-40 hover:[&::-webkit-calendar-picker-indicator]:opacity-80"
                    aria-label="Tanggal berangkat"
                  />
                </span>
              </label>

              {/* Baris 1, Kolom 3: Tanggal pulang */}
              <label className="flex h-[54px] min-w-0 flex-col justify-center overflow-hidden rounded-xl border border-[#0B5560]/15 bg-white px-3.5 transition focus-within:border-[#0B5560] focus-within:ring-2 focus-within:ring-[#0B5560]/15">
                <span className="text-[11px] font-medium text-ink/60">
                  Tanggal pulang
                </span>
                <span className="mt-0.5 flex min-w-0 items-center gap-2">
                  <CalendarDays
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 text-[#0B5560]"
                    aria-hidden="true"
                  />
                  <input
                    type="date"
                    required
                    min={startDate || today || undefined}
                    value={endDate}
                    onChange={(event) => setEndDate(event.target.value)}
                    className="w-full min-w-0 bg-transparent text-sm font-semibold text-ink outline-none [color-scheme:light] [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-40 hover:[&::-webkit-calendar-picker-indicator]:opacity-80"
                    aria-label="Tanggal pulang"
                  />
                </span>
              </label>

              {/* Baris 2, Kolom 1: Jumlah orang (dengan batas maksimal terlihat jelas) */}
              <div className="min-w-0">
                <label
                  className={`flex h-[54px] min-w-0 flex-col justify-center overflow-hidden rounded-xl border bg-white px-3.5 transition ${
                    isOverCapacity
                      ? "border-red-500 ring-2 ring-red-500/15"
                      : "border-[#0B5560]/15 focus-within:border-[#0B5560] focus-within:ring-2 focus-within:ring-[#0B5560]/15"
                  }`}
                >
                  <span className="flex items-center justify-between text-[11px] font-medium text-ink/60">
                    <span>Jumlah orang</span>
                    <span className="text-[10px] text-ink/45">
                      Maks. {MAX_GUESTS}
                    </span>
                  </span>
                  <span className="mt-0.5 flex min-w-0 items-center gap-2">
                    <Users
                      size={16}
                      strokeWidth={1.75}
                      className="shrink-0 text-[#0B5560]"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={people}
                      onChange={(event) => handlePeopleChange(event.target.value)}
                      className="w-full min-w-0 bg-transparent text-sm font-semibold tabular-nums text-ink outline-none"
                      aria-label={`Jumlah orang, maksimal ${MAX_GUESTS}`}
                    />
                    <span className="shrink-0 text-xs text-ink/45">orang</span>
                  </span>
                </label>
                {isOverCapacity && (
                  <p className="mt-1 text-[11px] font-medium text-red-600">
                    Maksimal {MAX_GUESTS} orang per pemesanan rombongan.
                  </p>
                )}
              </div>

              {/* Baris 2, Kolom 2: Maksimal budget (berformat titik otomatis) */}
              <label className="flex h-[54px] min-w-0 flex-col justify-center overflow-hidden rounded-xl border border-[#0B5560]/15 bg-white px-3.5 transition focus-within:border-[#0B5560] focus-within:ring-2 focus-within:ring-[#0B5560]/15">
                <span className="text-[11px] font-medium text-ink/60">
                  Maksimal budget
                </span>
                <span className="mt-0.5 flex min-w-0 items-center gap-2">
                  <WalletCards
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 text-[#967c46]"
                    aria-hidden="true"
                  />
                  <span className="flex min-w-0 flex-1 items-center gap-1.5">
                    <span className="shrink-0 text-xs font-medium text-ink/45">
                      Rp
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={formatThousands(budget)}
                      onChange={(event) => handleBudgetChange(event.target.value)}
                      className="w-full min-w-0 bg-transparent text-sm font-semibold tabular-nums text-ink outline-none"
                      aria-label="Maksimal budget dalam rupiah"
                    />
                  </span>
                </span>
              </label>

              {/* Baris 2, Kolom 3: Tombol Utama Bulat Emas */}
              <button
                type="submit"
                disabled={isSearching || isOverCapacity}
                aria-busy={isSearching}
                className="h-[54px] w-full whitespace-nowrap rounded-full bg-[#967c46] px-8 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-[#826a39] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2 lg:col-span-1"
              >
                {isSearching ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    <span className="animate-pulse">Mencari...</span>
                  </span>
                ) : (
                  "Cari paket"
                )}
              </button>
            </form>

            {/* Bar Bawah: Logo Metode Pembayaran (Tanpa PayLater) + Penunjuk Hasil Pencarian */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#0B5560]/10 pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-medium text-ink/55">
                  Pembayaran:
                </span>
                {PAYMENT_BADGES.map((badge) => (
                  <span
                    key={badge.label}
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-tight ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={scrollToCatalog}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0B5560]/8 px-3 py-1.5 text-[11px] font-bold text-[#0B5560] transition hover:bg-[#0B5560]/15"
              >
                <span>
                  {hasActiveFilter
                    ? `${list.length} hasil cocok — lihat di bawah`
                    : `Lihat ${list.length} tempat di bawah`}
                </span>
                <ArrowDown size={13} className="animate-bounce" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* KONTEN UTAMA DI BAWAH HERO */}
      <div className="mx-auto w-full min-w-0 max-w-6xl px-4 pt-7 sm:px-6 sm:pt-9 lg:px-8 lg:pt-10">
        {/* Ringkasan Angka (Horizontal 3 Kolom) */}
        <section className="min-w-0">
          <MotionGrid
            className="grid min-w-0 grid-cols-3 gap-2.5 sm:gap-5"
            itemClassName="h-full min-w-0"
          >
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="glass-card flex h-full min-w-0 flex-col items-center justify-center rounded-2xl border border-[#0B5560]/10 px-2.5 py-4 text-center sm:flex-row sm:gap-4 sm:px-6 sm:py-5 sm:text-left"
              >
                <p
                  className={`text-xl font-semibold leading-none tabular-nums sm:text-3xl ${metric.color}`}
                >
                  <CountUp value={metric.value} />
                  {metric.suffix}
                </p>
                <p className="mt-1.5 text-[10px] font-medium leading-tight text-ink/60 sm:mt-0 sm:text-sm">
                  {metric.label}
                </p>
              </div>
            ))}
          </MotionGrid>
          <p className="mt-2 text-right text-[11px] text-ink/40">
            Katalog demo; bukan dampak ekonomi nyata
          </p>
        </section>

        {/* Banner Asisten Perjalanan (tanpa maskot) */}
        <section className="mt-6 min-w-0 sm:mt-8">
          <div className="relative flex flex-col items-start justify-between gap-4 overflow-hidden rounded-2xl border border-[#0B5560]/15 bg-gradient-to-r from-[#0B5560] via-[#0d6470] to-[#0B5560] px-5 py-5 text-white shadow-sm sm:flex-row sm:items-center sm:px-7">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#F0D69F]">
                Asisten Perjalanan
              </p>
              <h2 className="mt-1 text-base font-semibold leading-snug sm:text-lg">
                Bingung susun itinerary & hitung estimasi rombongan?
              </h2>
              <p className="mt-0.5 text-xs text-white/80">
                Tanya Samasta AI untuk rekomendasi desa, homestay, hingga jadwal per hari.
              </p>
            </div>
            <Link
              href="/chat"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-ivory px-5 text-xs font-bold text-[#0B5560] shadow-sm transition hover:-translate-y-0.5 hover:bg-white"
            >
              <Sparkles size={14} className="text-[#967c46]" />
              Mulai konsultasi
            </Link>
          </div>
        </section>

        {/* Desa Pilihan & Filter Layanan */}
        <div className="mt-8 grid min-w-0 gap-8 sm:mt-10 lg:grid-cols-12">
          <section className="min-w-0 lg:col-span-8">
            <div className="mb-4 flex min-h-[42px] items-end justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0B5560]">
                  Filter berdasarkan desa
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#0B5560]">
                  Desa pilihan
                </h2>
              </div>
            </div>
            <div className="nested-scroll-x -mx-4 overflow-x-auto pb-1 no-scrollbar sm:mx-0 lg:overflow-visible">
              <MotionGrid
                className="flex w-max gap-3 px-4 sm:px-0 lg:grid lg:w-full lg:auto-rows-[160px] lg:grid-cols-3"
                itemClassName="h-full w-40 min-w-0 shrink-0 lg:h-full lg:w-auto"
              >
                {VILLAGES.map((village) => (
                  <button
                    key={village.id}
                    type="button"
                    aria-pressed={selectedVillage === village.id}
                    onClick={() => selectVillage(village.id)}
                    className={`group relative h-28 w-full shrink-0 overflow-hidden rounded-2xl border border-transparent text-left shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-terracotta/50 hover:shadow-lg lg:h-full ${
                      selectedVillage === village.id
                        ? "ring-2 ring-gold ring-offset-2 ring-offset-oat"
                        : ""
                    }`}
                  >
                    <img
                      src={village.img}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-[#0B5560]/80 via-[#0B5560]/15 to-transparent" />
                    {selectedVillage === village.id && (
                      <span className="absolute right-2.5 top-2.5 rounded-full border border-terracotta/20 bg-ivory/95 px-2.5 py-1 text-[9px] font-bold text-terracotta shadow-sm">
                        Terpilih
                      </span>
                    )}
                    <span className="absolute inset-x-3.5 bottom-3.5">
                      <span className="block truncate text-xs font-bold text-white sm:text-sm">
                        {village.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-white/75">
                        {village.area}
                      </span>
                    </span>
                  </button>
                ))}
              </MotionGrid>
            </div>
          </section>

          <section className="min-w-0 lg:col-span-4">
            <div className="mb-4 flex min-h-[42px] items-end justify-between gap-2">
              <h2 className="text-xl font-semibold tracking-tight text-[#0B5560]">
                Filter layanan
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="shrink-0 rounded-full px-3 py-1.5 text-xs font-bold text-[#0B5560]/65 transition-colors hover:bg-[#0B5560]/5 hover:text-[#0B5560]"
              >
                Semua
              </button>
            </div>
            <MotionGrid
              className="grid min-w-0 grid-cols-4 gap-2 sm:gap-2.5 lg:auto-rows-[160px] lg:grid-cols-2 lg:gap-3"
              itemClassName="h-full min-w-0"
            >
              {categories.map(({ label, icon: Icon, filter: value }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setFilter(value)}
                  aria-pressed={filter === value}
                  className={`relative flex h-full min-h-[80px] w-full min-w-0 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border px-1 transition-all duration-300 lg:min-h-0 lg:gap-2 lg:px-2 ${
                    filter === value
                      ? "border-terracotta/20 bg-terracotta/10 text-terracotta shadow-sm"
                      : "glass-card border-white/80 text-[#0B5560] hover:-translate-y-0.5 hover:shadow-soft"
                  }`}
                >
                  {filter === value && (
                    <motion.span
                      layoutId="home-category-filter"
                      className="absolute inset-0 rounded-2xl border border-terracotta/20 bg-terracotta/10"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    />
                  )}
                  <Icon className="relative z-10 shrink-0" size={20} strokeWidth={1.7} />
                  <span className="relative z-10 w-full truncate text-center text-[10px] font-bold sm:text-xs">
                    {label}
                  </span>
                </button>
              ))}
            </MotionGrid>
          </section>
        </div>

        {/* Katalog Demo */}
        <ScrollReveal id="catalog" className="mt-10 min-w-0 scroll-mt-20 sm:mt-12">
          <div className="mb-5 flex min-w-0 items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0B5560]">
                Katalog demo
              </p>
              <h2 className="mt-1 truncate text-xl font-semibold tracking-tight text-[#0B5560] sm:text-2xl">
                {selectedVillage
                  ? `Tempat di ${
                      VILLAGES.find((village) => village.id === selectedVillage)?.name
                    }`
                  : "Tempat untuk dijelajahi"}
              </h2>
            </div>
            <Link
              href="/chat"
              className="shrink-0 whitespace-nowrap text-xs font-bold text-[#0B5560]/65 transition hover:text-[#0B5560]"
            >
              Buka panduan
            </Link>
          </div>

          {list.length === 0 ? (
            <div className="glass-card rounded-2xl border border-[#0B5560]/10 p-6 text-sm text-ink/60">
              Belum ada hasil. Coba kata kunci lain atau tanya AI.
            </div>
          ) : (
            <MotionGrid
              className="grid min-w-0 grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
              itemClassName="h-full min-w-0"
            >
              {list.map((place) => (
                <Link
                  key={place.id}
                  href={`/place/${place.id}`}
                  className="glass-card group block h-full min-w-0 overflow-hidden rounded-2xl border border-[#0B5560]/10 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-terracotta/50 hover:shadow-lg"
                >
                  <div className="relative h-[136px] overflow-hidden sm:h-[140px] lg:h-48">
                    <motion.img
                      layoutId={`place-image-${place.id}`}
                      src={place.img}
                      alt={place.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      transition={{
                        layout: { type: "spring", stiffness: 300, damping: 30 },
                      }}
                    />
                    <span className="absolute right-2.5 top-2.5 rounded-full bg-ivory/90 px-2.5 py-1 text-[9px] font-bold text-[#0B5560] shadow-sm">
                      DEMO
                    </span>
                  </div>
                  <div className="p-3 sm:p-4">
                    <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink/40">
                      {place.cat}
                    </p>
                    <h3 className="mt-1 min-h-10 break-words text-[14px] font-semibold leading-snug text-[#0B5560] sm:text-[15px] lg:text-base">
                      {place.name}
                    </h3>
                    <p className="mt-1 truncate text-[11px] text-ink/45">
                      {VILLAGES.find((village) => village.id === place.villageId)
                        ?.name || place.area}
                    </p>
                    <p className="mt-2 truncate text-xs font-bold text-[#0B5560] sm:text-sm">
                      {place.price}
                    </p>
                  </div>
                </Link>
              ))}
            </MotionGrid>
          )}
        </ScrollReveal>
      </div>
    </main>
  );
}