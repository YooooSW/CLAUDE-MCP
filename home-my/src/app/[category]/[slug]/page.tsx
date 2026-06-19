import Link from "next/link";
import { notFound } from "next/navigation";
import { NewsletterForm } from "@/components/newsletter-form";
import { PostBody } from "@/components/post-body";
import { categories, getCategory, getPost, posts } from "@/lib/content";
import { getPostBody } from "@/lib/posts";

export function generateStaticParams() {
  return posts.map((p) => ({ category: p.category, slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/[category]/[slug]">,
) {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) return {};
  return { title: post.title, description: post.excerpt };
}

function md(date: string) {
  return date.slice(5).replace("-", ".");
}

export default async function PostPage(
  props: PageProps<"/[category]/[slug]">,
) {
  const { category, slug } = await props.params;
  const post = getPost(slug);
  const cat = getCategory(category);
  if (!post || !cat || post.category !== category) notFound();

  const body = getPostBody(slug);

  const related = posts
    .filter((p) => p.slug !== slug && p.category === post.category)
    .slice(0, 2);

  return (
    <article>
      <header className="px-6 md:px-12 pt-14">
        <div className="mono flex gap-2 items-center text-[11px] uppercase tracking-[0.1em] text-[var(--soft)] mb-7 whitespace-nowrap flex-wrap">
          <Link href="/" className="hover:text-[var(--accent-ink)]">
            홈
          </Link>
          <span>/</span>
          <Link href={`/${cat.slug}`} className="hover:text-[var(--accent-ink)]">
            {cat.title}
          </Link>
          {post.kicker && (
            <>
              <span>/</span>
              <span>{post.kicker}</span>
            </>
          )}
        </div>
        <h1
          className="text-[clamp(34px,5vw,58px)] leading-[1.06] font-extrabold tracking-[-0.027em] m-0 mb-6"
          style={{ maxWidth: "18ch", wordBreak: "keep-all" }}
        >
          {post.title}
        </h1>
        <p
          className="text-[clamp(16px,1.7vw,20px)] leading-[1.8] text-[var(--ink2)] max-w-[640px] m-0 mb-[30px]"
          style={{ wordBreak: "keep-all" }}
        >
          {post.excerpt}
        </p>
        <div className="flex flex-wrap border-t border-b border-[var(--ink)]">
          <div className="py-3.5 pr-9 mr-9 border-r border-[var(--line)]">
            <div className="text-[9px] uppercase tracking-[0.14em] text-[var(--soft)] mb-1">
              글
            </div>
            <div className="text-[14px] font-semibold whitespace-nowrap">
              편집부
            </div>
          </div>
          <div className="py-3.5 pr-9 mr-9 border-r border-[var(--line)]">
            <div className="text-[9px] uppercase tracking-[0.14em] text-[var(--soft)] mb-1">
              발행
            </div>
            <div className="mono text-[14px] font-semibold whitespace-nowrap">
              {post.date}
            </div>
          </div>
          <div className="py-3.5 pr-9 mr-9 border-r border-[var(--line)]">
            <div className="text-[9px] uppercase tracking-[0.14em] text-[var(--soft)] mb-1">
              분량
            </div>
            <div className="text-[14px] font-semibold whitespace-nowrap">
              읽는 데 {post.readingTime}
            </div>
          </div>
          <div className="py-3.5">
            <div className="text-[9px] uppercase tracking-[0.14em] text-[var(--soft)] mb-1">
              도면
            </div>
            <div className="mono text-[14px] font-semibold whitespace-nowrap">
              A—02
            </div>
          </div>
        </div>
      </header>

      <figure className="relative mt-[34px] mx-6 md:mx-12">
        <div className="imgslot w-full h-[280px] md:h-[430px]">커버 이미지</div>
        <figcaption className="absolute left-3.5 bottom-3 text-[10px] uppercase tracking-[0.14em] text-[var(--soft)] bg-[rgba(247,245,239,0.85)] px-2 py-[3px]">
          FIG. 01 — {post.kicker ?? cat.title}
        </figcaption>
      </figure>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_minmax(0,680px)_1fr] py-11 md:py-12 pb-16">
        <div className="md:col-start-2 px-6">
          {body ? (
            <PostBody markdown={body} />
          ) : (
            <div className="text-[var(--soft)]">
              <p className="leading-relaxed">{post.excerpt}</p>
              <p className="mt-8 text-sm">
                본문은 곧 추가됩니다. 뉴스레터를 구독하시면 새 글이 올라올 때
                가장 먼저 받아보실 수 있습니다.
              </p>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t border-[var(--ink)]">
          <div className="flex items-baseline gap-[14px] px-6 md:px-12 pt-12">
            <h2 className="text-[14px] font-bold tracking-[0.01em] m-0">
              이어 읽기
            </h2>
            <div className="flex-1 border-t border-[var(--line)]" />
            <Link
              href={`/${cat.slug}`}
              className="text-[10.5px] uppercase tracking-[0.14em] text-[var(--soft)] hover:text-[var(--accent-ink)]"
            >
              {cat.title} 전체 →
            </Link>
          </div>
          <div className="pt-4 px-6 md:px-12">
            {related.map((r, idx) => (
              <Link
                key={r.slug}
                href={`/${r.category}/${r.slug}`}
                className={`group grid grid-cols-[34px_1fr_64px] md:grid-cols-[46px_132px_1fr_76px] gap-3.5 md:gap-6 items-center py-5 transition-all relative hover:bg-[var(--panel)] hover:pl-3.5 ${
                  idx === 0
                    ? "border-t border-t-[var(--ink)]"
                    : "border-t border-t-[var(--line)]"
                } ${idx === related.length - 1 ? "border-b border-b-[var(--line)]" : ""}`}
              >
                <div className="mono text-[12px] text-[var(--soft)]">
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <div className="hidden md:block text-[11px] uppercase tracking-[0.1em] text-[var(--ink2)]">
                  {categories.find((c) => c.slug === r.category)?.title}
                </div>
                <div>
                  <h4
                    className="text-[18px] md:text-[20px] font-bold tracking-[-0.02em] m-0 transition-colors group-hover:text-[var(--accent-ink)]"
                    style={{ wordBreak: "keep-all" }}
                  >
                    {r.title}
                  </h4>
                  <div
                    className="hidden md:block text-[13.5px] text-[var(--soft)] mt-1"
                    style={{ wordBreak: "keep-all" }}
                  >
                    {r.excerpt}
                  </div>
                </div>
                <div className="mono text-right text-[12px] text-[var(--soft)]">
                  {md(r.date)}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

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
          이런 글이 격주로 도착합니다. 트렌드가 아니라 관점으로.
        </p>
        <NewsletterForm />
      </section>
    </article>
  );
}
