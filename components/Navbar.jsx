"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/#catalog", label: "Jelajahi" },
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
    const hideTimer = window.setTimeout(() => setShowHint(false), 6500);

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
    : "Konsultasi dulu yuk!";

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#0B5560] pt-[env(safe-area-inset-top)] text-oat shadow-sm">
        <nav
          aria-label="Navigasi Samasta AI"
          className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8"
        >
          {/* Logo Utama */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5 text-oat sm:gap-3">
            <img
              src="/logo.png"
              alt="Logo Samasta AI"
              className="h-10 w-10 shrink-0 rounded-full border border-white/25 object-cover shadow-sm sm:h-11 sm:w-11"
            />
            <span className="flex flex-col leading-none">
              <span className="font-sans text-base font-semibold tracking-tight text-white sm:text-lg">
                Samasta AI
              </span>
              <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.18em] text-[#F0D69F]">
                Demo
              </span>
            </span>
          </Link>

          {/* Menu Bersih Khusus Pengunjung / Wisatawan */}
          <div className="flex items-center gap-1 sm:gap-2">
            {NAV_LINKS.map(({ href, label }) => {
              const active = href === "/" && pathname === "/";
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-200 sm:px-4 ${
                    active
                      ? "bg-white/15 text-white ring-1 ring-inset ring-white/20"
                      : "text-oat/85 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Tombol Konsultasi AI di Kanan Bawah + Pop-up Serong Atas Kiri */}
      {showChatWidget && (
        <div className="pointer-events-none fixed bottom-24 right-4 z-40 sm:right-6 lg:bottom-6">
          <div className="relative flex items-center justify-end">
            {/* Bubble Serong Atas Kiri */}
            <Link
              href="/chat"
              onClick={markAsRead}
              tabIndex={isHintVisible ? 0 : -1}
              aria-hidden={!isHintVisible}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className={`group absolute bottom-[calc(100%+12px)] right-8 origin-bottom-right whitespace-nowrap rounded-2xl bg-[#0B5560] px-4 py-2 text-xs font-bold text-white shadow-[0_12px_28px_-6px_rgba(11,85,96,0.5)] transition-all duration-300 ease-out hover:bg-[#09464f] sm:right-10 ${
                isHintVisible
                  ? "pointer-events-auto translate-x-0 translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none translate-x-2 translate-y-2 scale-95 opacity-0"
              }`}
            >
              {/* Ekor diagonal mengarah ke ikon lingkaran di kanan bawah */}
              <span
                aria-hidden="true"
                className="absolute -bottom-1 right-2.5 h-2.5 w-2.5 rotate-45 bg-[#0B5560] transition-colors duration-300 group-hover:bg-[#09464f]"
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

            {/* Ikon Bulat Langsung ke /chat */}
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
              className="pointer-events-auto relative h-14 w-14 shrink-0 rounded-[9999px] border-2 border-white bg-white shadow-[0_10px_28px_-4px_rgba(11,85,96,0.45)] transition-transform duration-200 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5560] focus-visible:ring-offset-2 sm:h-16 sm:w-16"
            >
              <img
                src="/logo1.png"
                alt="Konsultasi Samasta AI"
                className="h-full w-full rounded-[9999px] object-cover"
              />
              {hasUnread && (
                <span
                  aria-hidden="true"
                  className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center"
                >
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-[9999px] bg-[#967c46] opacity-75" />
                  <span className="relative inline-flex h-5 min-w-5 items-center justify-center rounded-[9999px] border-2 border-white bg-[#967c46] px-1 text-[10px] font-bold leading-none text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                </span>
              )}
            </Link>
          </div>
        </div>
      )}
    </>
  );
}