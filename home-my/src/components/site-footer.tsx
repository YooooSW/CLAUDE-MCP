import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="flex justify-between items-center px-6 md:px-12 py-6 text-[10.5px] tracking-[0.06em] text-[var(--soft)] flex-wrap gap-2.5 border-t border-[var(--line)]">
      <span className="mono">HOME MY · © 2026 · 공간을 읽는 법</span>
      <nav className="flex gap-[18px]">
        <Link href="/interior" className="hover:text-[var(--accent-ink)]">
          인테리어
        </Link>
        <Link href="/basics" className="hover:text-[var(--accent-ink)]">
          IoT 기초
        </Link>
        <Link href="/guides" className="hover:text-[var(--accent-ink)]">
          가이드
        </Link>
        <Link href="/reviews" className="hover:text-[var(--accent-ink)]">
          기기 리뷰
        </Link>
      </nav>
    </footer>
  );
}
