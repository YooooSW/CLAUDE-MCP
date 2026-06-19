import Link from "next/link";
import { notFound } from "next/navigation";
import { NewsletterForm } from "@/components/newsletter-form";
import { categories, getCategory, getPostsByCategory } from "@/lib/content";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata(props: PageProps<"/[category]">) {
  const { category } = await props.params;
  const cat = getCategory(category);
  if (!cat) return {};
  return {
    title: cat.title,
    description: cat.description,
  };
}

function md(date: string) {
  return date.slice(5).replace("-", ".");
}

export default async function CategoryPage(props: PageProps<"/[category]">) {
  const { category } = await props.params;
  const cat = getCategory(category);
  if (!cat) notFound();

  const items = getPostsByCategory(cat.slug);

  return (
    <>
      <section className="px-6 md:px-12 py-14 md:py-16 border-b border-[var(--ink)]">
        <div className="flex items-center gap-[18px] mb-6">
          <div
            className="w-[42px] h-[42px] flex-shrink-0"
            style={{ background: "var(--ink)" }}
          />
          <div>
            <div className="mono text-[11px] uppercase tracking-[0.16em] text-[var(--soft)]">
              {cat.no} — {cat.slug.toUpperCase()}
            </div>
          </div>
        </div>
        <h1
          className="text-[clamp(40px,6vw,68px)] font-extrabold tracking-[-0.028em] m-0 leading-[1]"
          style={{ wordBreak: "keep-all" }}
        >
          {cat.title}
        </h1>
        <p
          className="text-[clamp(16px,1.7vw,20px)] leading-[1.8] text-[var(--ink2)] max-w-[640px] mt-[22px]"
          style={{ wordBreak: "keep-all" }}
        >
          {cat.description}
        </p>
        <div className="flex gap-9 mt-[30px]">
          <div>
            <div className="mono text-[26px] font-extrabold tracking-[-0.02em]">
              {items.length}
            </div>
            <div className="text-[11px] uppercase tracking-[0.1em] text-[var(--soft)] mt-[3px]">
              발행된 글
            </div>
          </div>
          <div>
            <div className="mono text-[26px] font-extrabold tracking-[-0.02em]">
              격주
            </div>
            <div className="text-[11px] uppercase tracking-[0.1em] text-[var(--soft)] mt-[3px]">
              발행 주기
            </div>
          </div>
          <div>
            <div className="mono text-[26px] font-extrabold tracking-[-0.02em]">
              0
            </div>
            <div className="text-[11px] uppercase tracking-[0.1em] text-[var(--soft)] mt-[3px]">
              협찬
            </div>
          </div>
        </div>
      </section>

      <div className="px-6 md:px-12 pt-2 pb-5">
        {items.length === 0 ? (
          <p className="text-[var(--soft)] py-12">
            아직 글이 없습니다. 곧 추가됩니다.
          </p>
        ) : (
          items.map((post) => (
            <Link
              key={post.slug}
              href={`/${post.category}/${post.slug}`}
              className="group grid grid-cols-[90px_1fr] md:grid-cols-[150px_1fr_90px] gap-4 md:gap-[30px] items-center py-[26px] border-b border-[var(--line)] transition-all hover:bg-[var(--panel)] hover:pl-3.5 relative"
            >
              <div className="imgslot w-[90px] h-[64px] md:w-[150px] md:h-[96px] transition-colors group-hover:border-[var(--accent)]">
                IMG
              </div>
              <div>
                <div className="text-[10.5px] uppercase tracking-[0.1em] text-[var(--accent-ink)] mb-[7px]">
                  {post.kicker ?? cat.title}
                </div>
                <h3
                  className="text-[20px] md:text-[24px] font-bold tracking-[-0.025em] m-0 mb-1.5 transition-colors group-hover:text-[var(--accent-ink)]"
                  style={{ wordBreak: "keep-all" }}
                >
                  {post.title}
                </h3>
                <p
                  className="text-[14px] text-[var(--soft)] m-0"
                  style={{ wordBreak: "keep-all" }}
                >
                  {post.excerpt}
                </p>
              </div>
              <div className="hidden md:block text-right mono text-[12px] text-[var(--soft)]">
                {md(post.date)}
              </div>
            </Link>
          ))
        )}
      </div>

      <section
        id="newsletter"
        className="border border-[var(--ink)] mx-6 md:mx-12 mt-12 p-12 md:px-12 md:py-[52px] text-center bg-[var(--panel)]"
      >
        <span className="tag block mb-4">Newsletter</span>
        <h3 className="text-[clamp(24px,3vw,32px)] font-extrabold tracking-[-0.025em] m-0 mb-3.5">
          {cat.title}, 격주로 한 편
        </h3>
        <p
          className="text-[15px] text-[var(--ink2)] max-w-[460px] mx-auto mb-7 leading-[1.75]"
          style={{ wordBreak: "keep-all" }}
        >
          새 글이 올라오면 가장 먼저 알려드립니다. 광고 없음.
        </p>
        <NewsletterForm />
      </section>
    </>
  );
}
