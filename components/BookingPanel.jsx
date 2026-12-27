"use client";

import { useMemo, useState } from "react";
import { CalendarDays, CreditCard, Users } from "lucide-react";

const PAYMENT_OPTIONS = [
  { id: "qris", label: "QRIS", desc: "Scan dari semua aplikasi bank & e-wallet" },
  { id: "va", label: "Transfer Bank / VA", desc: "BCA, Mandiri, BNI, BRI" },
  { id: "ewallet", label: "E-Wallet", desc: "GoPay, OVO, DANA" },
  { id: "card", label: "Kartu Debit / Kredit", desc: "Visa, Mastercard" },
];

function formatRupiah(num) {
  return `Rp ${Math.round(num || 0)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export default function BookingPanel({
  pricePerNight = 180000,
  maxGuests = 4,
  onSubmitBooking,
}) {
  const [nights, setNights] = useState(2);
  const [guests, setGuests] = useState(2);
  const [paymentMethod, setPaymentMethod] = useState("qris");

  const safeNights = Math.max(1, Number(nights) || 1);
  const safeGuests = Math.max(1, Number(guests) || 1);
  const isOverMax = safeGuests > maxGuests;

  const totalPrice = useMemo(
    () => pricePerNight * safeNights,
    [pricePerNight, safeNights]
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isOverMax) return;
    onSubmitBooking?.({
      nights: safeNights,
      guests: safeGuests,
      paymentMethod,
      totalPrice,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#0B5560]/15 bg-white p-5 shadow-sm"
    >
      {/* Baris Durasi Malam & Jumlah Tamu */}
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col rounded-xl border border-[#0B5560]/15 px-3 py-2.5">
          <span className="text-[11px] font-medium text-ink/60">
            Durasi menginap
          </span>
          <span className="mt-1 flex items-center gap-2">
            <CalendarDays size={16} className="shrink-0 text-[#0B5560]" />
            <input
              type="number"
              min="1"
              max="30"
              value={nights}
              onChange={(event) => setNights(event.target.value)}
              className="w-full bg-transparent text-sm font-semibold tabular-nums outline-none"
            />
            <span className="text-xs text-ink/50">malam</span>
          </span>
        </label>

        <label
          className={`flex flex-col rounded-xl border px-3 py-2.5 ${
            isOverMax ? "border-red-500" : "border-[#0B5560]/15"
          }`}
        >
          <span className="flex items-center justify-between text-[11px] font-medium text-ink/60">
            <span>Tamu</span>
            <span className="text-[10px]">Maks. {maxGuests}</span>
          </span>
          <span className="mt-1 flex items-center gap-2">
            <Users size={16} className="shrink-0 text-[#0B5560]" />
            <input
              type="number"
              min="1"
              value={guests}
              onChange={(event) => setGuests(event.target.value)}
              className="w-full bg-transparent text-sm font-semibold tabular-nums outline-none"
            />
            <span className="text-xs text-ink/50">orang</span>
          </span>
        </label>
      </div>

      {isOverMax && (
        <p className="text-xs font-medium text-red-600">
          Kapasitas maksimal unit ini {maxGuests} orang.
        </p>
      )}

      {/* Input Tipe Pembayaran (Tanpa PayLater) */}
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#0B5560]">
          <CreditCard size={15} />
          <span>Metode pembayaran</span>
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {PAYMENT_OPTIONS.map((option) => {
            const active = paymentMethod === option.id;
            return (
              <label
                key={option.id}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                  active
                    ? "border-[#0B5560] bg-[#0B5560]/5 ring-1 ring-[#0B5560]"
                    : "border-[#0B5560]/15 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={option.id}
                  checked={active}
                  onChange={() => setPaymentMethod(option.id)}
                  className="mt-0.5 accent-[#0B5560]"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-ink">
                    {option.label}
                  </span>
                  <span className="block text-[11px] text-ink/55">
                    {option.desc}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Ringkasan Perkiraan Total (Otomatis Berubah Kalau > 1 Malam) */}
      <div className="rounded-xl bg-[#0B5560]/5 px-4 py-3 text-sm">
        <div className="flex items-center justify-between text-xs text-ink/70">
          <span>
            {formatRupiah(pricePerNight)} × {safeNights} malam
          </span>
          <span className="tabular-nums">{formatRupiah(totalPrice)}</span>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-[#0B5560]/10 pt-2">
          <span className="font-semibold text-[#0B5560]">
            {safeNights > 1 ? `Total perkiraan (${safeNights} malam)` : "Total perkiraan"}
          </span>
          <span className="text-base font-bold text-[#0B5560] tabular-nums">
            {formatRupiah(totalPrice)}
          </span>
        </div>
      </div>

      <button
        type="submit"
        disabled={isOverMax}
        className="h-12 w-full rounded-full bg-[#0B5560] px-6 text-sm font-bold text-white transition hover:bg-[#09464f] disabled:cursor-not-allowed disabled:opacity-60"
      >
        Pesan penginapan
      </button>
    </form>
  );
}