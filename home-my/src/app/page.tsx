import Link from "next/link";
import { CategorySquare, CATEGORY_PATTERNS } from "@/components/category-square";
import { NewsletterForm } from "@/components/newsletter-form";
import { categories, posts } from "@/lib/content";

function md(date: string) {
  return date.slice(5).replace("-", ".");
}

export default function Home() {
  const hero = posts[0];
  const featured = posts.slice(1, 3);
  const recent = posts.slice(3, 7);

  return (
    <>
      {/* Hero */}
      <section className="relative px-6 md:px-12 pt-12 md:pt-16 pb-12 border-b border-[var(--ink)]">
        <div className="mono absolute top-[26px] left-6 md:left-12 right-6 md:right-12 flex justify-between text-[10px] text-[var(--soft)] whitespace-nowrap">
          <span>↤ Vol. 1 · 2026</span>
          <span>1 : 1 ↦</span>
        </div>
        <Link
          href={`/${hero.category}`}
          className="tag inline-block mb-5 hover:[&_.x]:underline"
        >
          {hero.kicker ?? "공간을 읽는 법"}{" "}
          <span className="x text-[var(--accent)]">/ 인테리어</span>
        </Link>
        <h1
          className="text-[clamp(38px,6vw,70px)] leading-[1.03] font-extrabold tracking-[-0.028em] m-0 mb-6"
          style={{ maxWidth: "14ch", wordBreak: "keep-all" }}
        >
          <Link
            href={`/${hero.category}/${hero.slug}`}
            className="transition-colors hover:text-[var(--accent-ink)]"
          >
            {hero.title}
          </Link>
        </h1>
        <p
          className="text-[clamp(16px,1.6vw,19px)] leading-[1.78] text-[var(--ink2)] max-w-[600px] m-0 mb-6"
          style={{ wordBreak: "keep-all" }}
        >
          {hero.excerpt}
        </p>
        <div className="mono flex gap-[18px] flex-wrap text-[11.5px] tracking-[0.04em] text-[var(--soft)]">
          <span>편집부</span>
          <span>· {hero.date}</span>
          <span>· {hero.readingTime} 읽기</span>
        </div>
      </section>

      {/* Hero cover */}
      <figure className="relative border-t border-[var(--line)]">
        <div className="imgslot w-full h-[340px] md:h-[340px]" style={{ background: "#f1eee5" }}>
          대표 이미지 영역
        </div>
        <figcaption className="absolute left-4 bottom-3 text-[10px] uppercase tracking-[0.16em] text-[var(--soft)] bg-[rgba(247,245,239,0.85)] px-2 py-[3px]">
          FIG. 01 — 표지
        </figcaption>
      </figure>

      {/* Legend (categories) */}
      <div className="flex items-center gap-[14px] px-6 md:px-12 pt-[30px]">
        <div className="text-[11px] uppercase tracking-[0.14em] text-[var(--soft)]">
          범례 — Legend
        </div>
        <div className="flex-1 border-t border-dashed border-[var(--line)]" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 border-b border-[var(--ink)]">
        {categories.map((cat, idx) => (
          <Link
            key={cat.slug}
            href={`/${cat.slug}`}
            className={`group block px-7 pt-7 pb-10 transition-colors hover:bg-[var(--panel)] ${
              idx > 0 ? "md:border-l md:border-l-[var(--line)]" : ""
            } ${idx > 1 ? "border-t border-t-[var(--line)] md:border-t-0" : ""} ${
              idx > 0 ? "sm:border-l sm:border-l-[var(--line)]" : ""
            }`}
          >
            <CategorySquare
              pattern={CATEGORY_PATTERNS[cat.slug] ?? "solid"}
              className="mb-[18px]"
            />
            <div className="mono text-[10.5px] tracking-[0.14em] text-[var(--soft)] mb-[9px]">
              {cat.no}
            </div>
            <h3 className="text-[22px] font-bold tracking-[-0.02em] m-0 mb-[5px]">
              {cat.title}
            </h3>
            <div className="text-[13.5px] text-[var(--ink2)] mb-[13px]">
              {cat.tagline}
            </div>
            <p
              className="text-[13px] leading-[1.7] text-[var(--soft)] m-0"
              style={{ wordBreak: "keep-all" }}
            >
              {cat.description}
            </p>
            <span className="inline-flex items-center gap-1.5 mt-4 text-[11.5px] tracking-[0.04em] text-[var(--accent-ink)] opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0">
              읽기 →
            </span>
          </Link>
        ))}
      </div>

      {/* Featured */}
      <div className="flex items-baseline gap-[14px] px-6 md:px-12 pt-12">
        <h2 className="text-[14px] font-bold tracking-[0.01em] m-0">추천 글</h2>
        <div className="flex-1 border-t border-[var(--line)]" />
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-[var(--soft)]">
          Selected
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 pt-6 px-6 md:px-12">
        {featured.map((post, idx) => (
          <Link
            key={post.slug}
            href={`/${post.category}/${post.slug}`}
            className={`group block pb-2 ${
              idx === 0 ? "md:pr-[30px]" : "md:pl-[30px] md:border-l md:border-l-[var(--line)]"
            }`}
          >
            <div className="imgslot w-full h-[230px] mb-[18px] transition-colors group-hover:border-[var(--accent)]">
              이미지
            </div>
            <div className="flex justify-between text-[11px] uppercase tracking-[0.06em] text-[var(--soft)] mb-2.5">
              <span className="text-[var(--accent-ink)]">
                {categories.find((c) => c.slug === post.category)?.title}
              </span>
              <span className="mono">{md(post.date)}</span>
            </div>
            <h3
              className="text-[25px] font-bold tracking-[-0.025em] m-0 mb-2 leading-[1.18] transition-colors group-hover:text-[var(--accent-ink)]"
              style={{ wordBreak: "keep-all" }}
            >
              {post.title}
            </h3>
            <p
              className="text-[14px] leading-[1.7] text-[var(--ink2)] m-0"
              style={{ wordBreak: "keep-all" }}
            >
              {post.excerpt}
            </p>
          </Link>
        ))}
      </div>

      {/* Recent */}
      <div className="flex items-baseline gap-[14px] px-6 md:px-12 pt-12">
        <h2 className="text-[14px] font-bold tracking-[0.01em] m-0">최근 글</h2>
        <div className="flex-1 border-t border-[var(--line)]" />
        <Link
          href="/interior"
          className="text-[10.5px] uppercase tracking-[0.14em] text-[var(--soft)] hover:text-[var(--accent-ink)]"
        >
          전체 보기 →
        </Link>
      </div>
      <div className="pt-4 px-6 md:px-12">
        {recent.map((post, idx) => (
          <Link
            key={post.slug}
            href={`/${post.category}/${post.slug}`}
            className={`group grid grid-cols-[34px_1fr_64px] md:grid-cols-[46px_132px_1fr_76px] gap-3.5 md:gap-6 items-center py-5 transition-all relative hover:bg-[var(--panel)] hover:pl-3.5 ${
              idx === 0 ? "border-t border-t-[var(--ink)]" : "border-t border-t-[var(--line)]"
            } ${idx === recent.length - 1 ? "border-b border-b-[var(--line)]" : ""}`}
          >
            <div className="mono text-[12px] text-[var(--soft)]">
              {String(idx + 1).padStart(2, "0")}
            </div>
            <div className="hidden md:block text-[11px] uppercase tracking-[0.1em] text-[var(--ink2)]">
              {categories.find((c) => c.slug === post.category)?.title}
            </div>
            <div>
              <h4
                className="text-[18px] md:text-[20px] font-bold tracking-[-0.02em] m-0 transition-colors group-hover:text-[var(--accent-ink)]"
                style={{ wordBreak: "keep-all" }}
              >
                {post.title}
              </h4>
              <div
                className="hidden md:block text-[13.5px] text-[var(--soft)] mt-1"
                style={{ wordBreak: "keep-all" }}
              >
                {post.excerpt}
              </div>
            </div>
            <div className="mono text-right text-[12px] text-[var(--soft)]">
              {md(post.date)}
            </div>
          </Link>
        ))}
      </div>

      {/* Newsletter */}
      <section
        id="newsletter"
        className="border border-[var(--ink)] mx-6 md:mx-12 mt-12 p-12 md:px-12 md:py-[52px] text-center bg-[var(--panel)]"
      >
        <span className="tag block mb-4">Newsletter</span>
        <h3 className="text-[clamp(24px,3vw,32px)] font-extrabold tracking-[-0.025em] m-0 mb-3.5">
          격주 목요일, 한 편의 글
        </h3>
        <p
          className="text-[15px] text-[var(--ink2)] max-w-[460px] mx-auto mb-7 leading-[1.75]"
          style={{ wordBreak: "keep-all" }}
        >
          유행을 좇지 않습니다. 빛, 동선, 비례 — 공간의 기본기를 다시 읽습니다.
          스마트홈은 그 안의 도구 하나로 다룹니다.
        </p>
        <NewsletterForm />
      </section>
    </>
  );
}
