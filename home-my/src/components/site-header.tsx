"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/", label: "홈" },
  { href: "/interior", label: "인테리어" },
  { href: "/basics", label: "IoT 기초" },
  { href: "/guides", label: "가이드" },
  { href: "/reviews", label: "기기 리뷰" },
  { href: "/editor/quick", label: "배치 툴" },
];

function sheetCode(pathname: string) {
  if (pathname === "/") return { code: "A—01", subject: "공간을 다루는 사람을 위한 가이드" };
  if (pathname.split("/").length === 2) return { code: "A—03", subject: "카테고리" };
  return { code: "A—02", subject: "글" };
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { code, subject } = sheetCode(pathname ?? "/");

  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isCurrent = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <>
      <header className="flex items-stretch border-b border-[var(--ink)] bg-[var(--panel)]">
        <Link href="/" className="flex items-center px-6 md:px-8 py-4 border-r border-[var(--ink)]">
          <b className="text-[20px] font-extrabold tracking-[0.05em]">HOME MY</b>
        </Link>

        <div className="hidden xl:flex flex-col justify-center px-5 py-3 border-r border-[var(--line)]">
          <div className="text-[9px] uppercase tracking-[0.16em] text-[var(--soft)] mb-1">
            Sheet
          </div>
          <div className="mono text-[13.5px] font-semibold">{code}</div>
        </div>
        <div className="hidden 2xl:flex flex-col justify-center px-5 py-3 border-r border-[var(--line)]">
          <div className="text-[9px] uppercase tracking-[0.16em] text-[var(--soft)] mb-1">
            Subject
          </div>
          <div className="text-[13.5px] font-semibold">{subject}</div>
        </div>

        <nav className="hidden md:flex items-center gap-1 ml-auto px-3">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-[13.5px] px-3 py-2 rounded-sm whitespace-nowrap transition-colors hover:bg-[rgba(90,110,58,0.08)] hover:text-[var(--accent-ink)] ${
                isCurrent(item.href)
                  ? "text-[var(--ink)] font-semibold"
                  : "text-[var(--ink2)]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="md:hidden flex items-center gap-1.5 ml-auto px-6 cursor-pointer"
          aria-label="메뉴 열기"
        >
          <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--soft)]">
            메뉴
          </span>
          <span className="block w-[22px] h-[1.6px] bg-[var(--ink)]" />
        </button>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-[9500] bg-[var(--paper)] flex flex-col px-7 pt-[84px] pb-10"
          style={{
            backgroundImage:
              "linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px)",
            backgroundSize: "46px 46px",
          }}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute top-[22px] right-6 text-[30px] leading-none cursor-pointer"
            aria-label="메뉴 닫기"
          >
            ×
          </button>
          <div className="text-[10.5px] uppercase tracking-[0.16em] text-[var(--soft)] mb-2">
            HOME MY — 메뉴
          </div>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="text-[30px] font-extrabold tracking-[-0.03em] py-[18px] border-b border-[var(--line)] active:text-[var(--accent-ink)]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
