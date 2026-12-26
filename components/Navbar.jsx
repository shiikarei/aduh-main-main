"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MODES = [
  { href: "/", label: "Mode Wisatawan" },
  { href: "/partner", label: "Mode Mitra UMKM" },
  { href: "/admin", label: "Mode Pengurus Desa" },
];
const HIDE = ["/login", "/register"];

const UNREAD_KEY = "samasta_ai_unread";
const UNREAD_EVENT = "samasta-unread-change";

function readUnreadCount() {
  if (typeof window === "undefined") return 0;
  const parsed = Number.parseInt(window.localStorage.getItem(UNREAD_KEY) || "0", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export default function Navbar() {
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const isHidden = HIDE.some((route) => pathname.startsWith(route));
  const isChatPage = pathname.startsWith("/chat");
  const showChatWidget = !isHidden && !isChatPage;
  const hasUnread = unreadCount > 0;

  // Sinkronisasi status notifikasi dari localStorage (termasuk antar tab)
  useEffect(() => {
    const syncUnread = () => {
      if (isChatPage) {
        if (readUnreadCount() > 0) {
          window.localStorage.setItem(UNREAD_KEY, "0");
          window.dispatchEvent(new Event(UNREAD_EVENT));
        }
        setUnreadCount(0);
        return;
      }
      setUnreadCount(readUnreadCount());
    };

    syncUnread();

    const handleStorage = (event) => {
      if (event.key === UNREAD_KEY || event.key === null) {
        syncUnread();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener(UNREAD_EVENT, syncUnread);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(UNREAD_EVENT, syncUnread);
    };
  }, [isChatPage]);

  // Atur tampil/hilang teks pop-up sesuai kondisi notifikasi
  useEffect(() => {
    if (!showChatWidget) {
      setShowHint(false);
      return;
    }

    if (hasUnread) {
      setShowHint(true);
      return;
    }

    setShowHint(false);
    const showTimer = window.setTimeout(() => setShowHint(true), 1000);
    const hideTimer = window.setTimeout(() => setShowHint(false), 6000);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [pathname, showChatWidget, hasUnread]);

  if (isHidden) return null;

  const markAsRead = () => {
    setUnreadCount(0);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(UNREAD_KEY, "0");
      window.dispatchEvent(new Event(UNREAD_EVENT));
    }
  };

  const isHintVisible = showHint || isHovered;

  const hintText = hasUnread
    ? unreadCount === 1
      ? "Ada 1 pesan baru!"
      : `Ada ${unreadCount} pesan baru!`
    : pathname.startsWith("/partner")
      ? "Tanya AI seputar UMKM yuk!"
      : pathname.startsWith("/admin")
        ? "Tanya AI kelola desa yuk!"
        : "Konsultasi dulu yuk!";

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#0B5560] pt-[env(safe-area-inset-top)] text-oat shadow-sm">
        <nav
          aria-label="Navigasi mode Samasta AI"
          className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8"
        >
          {/* Logo Custom Bulat */}
          <Link href="/" className="flex items-center gap-3 text-oat">
            <img
              src="/logo.png"
              alt="Logo Samasta AI"
              className="h-11 w-11 shrink-0 rounded-full border border-white/25 object-cover shadow-sm sm:h-12 sm:w-12"
            />
            <span className="flex flex-col leading-none">
              <span className="font-sans text-lg font-semibold tracking-tight text-white">
                Samasta AI
              </span>
              <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.18em] text-[#F0D69F]">
                Demo
              </span>
            </span>
          </Link>

          <div className="flex max-w-full items-center gap-1 overflow-x-auto no-scrollbar sm:gap-2">
            {MODES.map(({ href, label }) => {
              const active =
                href === "/" ? pathname === "/" : pathname.startsWith(href);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-[10px] font-medium transition-colors duration-200 sm:px-3.5 sm:text-xs ${
                    active
                      ? "bg-white/15 text-white ring-1 ring-inset ring-white/20"
                      : "text-oat/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Ikon Logo + Teks Pop-up (Langsung ke /chat) */}
      {showChatWidget && (
        <div className="pointer-events-none fixed bottom-24 left-4 z-40 flex items-center gap-3 sm:left-6 lg:bottom-20">
          <Link
            href="/chat"
            onClick={markAsRead}
            aria-label={
              hasUnread
                ? `${unreadCount} pesan baru - Buka chat Samasta AI`
                : `${hintText} - Buka chat Samasta AI`
            }
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onFocus={() => setIsHovered(true)}
            onBlur={() => setIsHovered(false)}
            className="pointer-events-auto relative h-14 w-14 shrink-0 rounded-full border-2 border-white bg-white shadow-[0_10px_28px_-4px_rgba(11,85,96,0.45)] transition-transform duration-200 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5560] focus-visible:ring-offset-2 sm:h-16 sm:w-16"
          >
            <img
              src="/logo1.png"
              alt="Konsultasi Samasta AI"
              className="h-full w-full rounded-full object-cover"
            />
            {/* Badge kuning hanya muncul jika ada notifikasi */}
            {hasUnread && (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center"
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#967c46] opacity-75" />
                <span className="relative inline-flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-[#967c46] px-1 text-[10px] font-bold leading-none text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              </span>
            )}
          </Link>

          {/* Teks Pop-up Bubble yang Menyesuaikan Kondisi */}
          <Link
            href="/chat"
            onClick={markAsRead}
            tabIndex={isHintVisible ? 0 : -1}
            aria-hidden={!isHintVisible}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`group relative whitespace-nowrap rounded-full bg-[#0B5560] px-4 py-2 text-xs font-bold text-white shadow-[0_10px_25px_-6px_rgba(11,85,96,0.45)] transition-all duration-300 ease-out hover:bg-[#09464f] ${
              isHintVisible
                ? "pointer-events-auto translate-x-0 scale-100 opacity-100"
                : "pointer-events-none -translate-x-2 scale-95 opacity-0"
            }`}
          >
            <span
              aria-hidden="true"
              className="absolute -left-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 bg-[#0B5560] transition-colors duration-300 group-hover:bg-[#09464f]"
            />
            <span className="relative flex items-center gap-1.5">
              {hasUnread && (
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 rounded-full bg-[#F0D69F]"
                />
              )}
              <span>{hintText}</span>
            </span>
          </Link>
        </div>
      )}
    </>
  );
}