import { excludeRetiredAreaLinks } from "lib/retiredAreas";
// pages/blog/[slug].tsx
import prisma from "../../../lib/prisma";
import { GetServerSideProps } from "next";
import Head from "next/head";
import Image from "next/image";
import { Analytics } from "@vercel/analytics/next";
import { FaCalendarAlt, FaWhatsapp } from "react-icons/fa";

import { Menu as MenuComponent } from "components/Menu";
import Footer from "components/Footer";
import { MenuData, LinkItem } from "../../types/index";
import Blog from "components/Blog";
import RelatedPosts, { RelatedPostItem } from "components/RelatedPosts";
import { resolvePublicBlogAlias } from "../../lib/blogSlugSync";
import { resolveLegacyBlogSlugRedirect } from "../../lib/slug";
import { setPrivateNoStore, setPublicContentCache } from "../../lib/publicCache";
import { WHATSAPP_GTM_ATTR, articleWhatsappHref } from "../../lib/whatsapp";

const RELATED_LIMIT = 6;

/* =========================
   INTERFACES
========================= */

interface BlogFoto {
  id: string;
  detalhes: string | null;
  img: string;
  createdAt: string;
  updatedAt: string;
}

interface BlogPostProps {
  id: string;
  title: string;
  content: string;
  author: string;
  createdAt: string;
  slug: string;
  items: BlogFoto[];
  publico: boolean;
  subtitle: string | null;
  description: string | null;
  seoTitle: string | null;
  metaDescription: string | null;
  keywords: string | null;
  updatedAt: string;
}

interface BlogPageProps {
  post: BlogPostProps | null;
  menu: MenuData | null;
  relatedPosts: RelatedPostItem[];
}

/* =========================
   HELPERS
========================= */

const formatDate = (dateString: string) => {
  try {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "Data desconhecida";
  }
};

/* =========================
   GET SERVER SIDE PROPS
========================= */

export const getServerSideProps: GetServerSideProps<BlogPageProps> = async (
  context
) => {
  setPrivateNoStore(context.res);
  const { slug } = context.query;
  const postSlug = Array.isArray(slug) ? slug[0] : slug;

  if (!postSlug || typeof postSlug !== "string" || postSlug.length > 512) {
    return { notFound: true };
  }

  try {
    // The stored unique slug is authoritative. Never scan or write the blog
    // table for a canonical article request.
    let post = await prisma.blog.findUnique({
      where: { slug: postSlug },
      include: { items: true },
    });

    // Old records without a stored slug are still reachable by their ID.
    if (!post && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(postSlug)) {
      post = await prisma.blog.findUnique({ where: { id: postSlug }, include: { items: true } });
    }

    if (!post) {
      const legacyTarget = resolveLegacyBlogSlugRedirect(postSlug);
      const target = legacyTarget || (await resolvePublicBlogAlias(postSlug));
      if (target && target !== postSlug) {
        // Do not redirect using stale alias data if an article was unpublished
        // or its slug changed. Verify a current public target.
        const destination = await prisma.blog.findFirst({
          where: { publico: true, OR: [{ slug: target }, { id: target, slug: null }] },
          select: { id: true, slug: true },
        });
        if (destination) {
          return {
            redirect: {
              destination: `/blog/${encodeURIComponent(destination.slug || destination.id)}`,
              statusCode: 301,
            },
          };
        }
      }
      return { notFound: true };
    }
    if (!post.publico) return { notFound: true };
    if (post.slug && post.slug !== postSlug) {
      return { redirect: { destination: `/blog/${encodeURIComponent(post.slug)}`, statusCode: 301 } };
    }

    const menus = await prisma.menu.findMany();
    const rawMenu = menus[0] ?? null;

    let formattedMenu: MenuData | null = null;

    if (rawMenu && Array.isArray(rawMenu.links)) {
      const links: LinkItem[] = excludeRetiredAreaLinks(rawMenu.links as unknown as LinkItem[]).map((link: any) => ({
        id: link.id,
        text: link.text,
        url: link.url,
        ...(link.target ? { target: link.target } : {}),
      }));

      formattedMenu = {
        logoUrl: rawMenu.logoUrl || "/images/logo.png",
        links,
      };
    }

    const formattedPost: BlogPostProps = {
      id: post.id,
      title: post.title,
      // ⚠️ mantendo sua lógica (content vem do description)
      content: post.description || "",
      author: (post as any).author || "Livre de Multas",
      slug: post.slug ?? post.id,
      publico: post.publico,
      subtitle: post.subtitle,
      description: post.description,
      seoTitle: (post as any).seoTitle ?? null,
      metaDescription: (post as any).metaDescription ?? null,
      keywords: (post as any).keywords ?? null,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
      items: post.items.map((item) => ({
        id: item.id,
        detalhes: item.detalhes,
        img: item.img,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      })),
    };

    // Relacionados curados (relatedSlugs) + fallback automático por ordem
    const curatedSlugs = (post.relatedSlugs || []).filter(
      (s) => s && s !== post.slug
    );
    let relatedPosts: RelatedPostItem[] = [];

    if (curatedSlugs.length > 0) {
      const curated = await prisma.blog.findMany({
        where: {
          slug: { in: curatedSlugs },
          publico: true,
        },
        select: { title: true, slug: true, subtitle: true },
      });
      const bySlug = new Map(
        curated
          .filter((p) => p.slug)
          .map((p) => [p.slug as string, p])
      );
      relatedPosts = curatedSlugs
        .map((s) => bySlug.get(s))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .map((p) => ({
          title: p.title,
          slug: p.slug as string,
          subtitle: p.subtitle,
        }));
    }

    if (relatedPosts.length < RELATED_LIMIT) {
      const excludeSlugs = [
        post.slug,
        ...relatedPosts.map((p) => p.slug),
      ].filter(Boolean) as string[];

      const fallback = await prisma.blog.findMany({
        where: {
          publico: true,
          AND: [
            { slug: { not: null } },
            ...(excludeSlugs.length > 0
              ? [{ slug: { notIn: excludeSlugs } }]
              : []),
          ],
        },
        orderBy: { order: "asc" },
        take: RELATED_LIMIT - relatedPosts.length,
        select: { title: true, slug: true, subtitle: true },
      });

      relatedPosts = [
        ...relatedPosts,
        ...fallback
          .filter((p) => p.slug)
          .map((p) => ({
            title: p.title,
            slug: p.slug as string,
            subtitle: p.subtitle,
          })),
      ];
    }

    setPublicContentCache(context.res);
    return {
      props: {
        post: formattedPost,
        menu: formattedMenu,
        relatedPosts,
      },
    };
  } catch (error) {
    console.error("[BLOG SLUG ERROR]", error);
    // A database outage is not a missing article; keep it out of the 404/SEO path.
    throw error;
  }
};

/* =========================
   PAGE
========================= */

const BASE_URL = "https://www.livredemultasoficial.com.br";

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function truncateForMeta(text: string, maxLen: number = 158): string {
  if (!text || text.length <= maxLen) return text;
  return text.slice(0, maxLen - 3).trim() + "...";
}

export default function BlogPage({ post, menu, relatedPosts }: BlogPageProps) {
  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-950 text-white">
        <h1 className="text-2xl font-bold">404 – Artigo não encontrado</h1>
      </div>
    );
  }

  const canonicalUrl = `${BASE_URL}/blog/${post.slug}`;
  const coverImage = post.items[0]?.img || "/images/banner03.png";
  const ogImage = coverImage.startsWith("http") ? coverImage : `${BASE_URL}${coverImage.startsWith("/") ? "" : "/"}${coverImage}`;
  const metaDescription = truncateForMeta(
    post.metaDescription?.trim() ||
      post.subtitle?.trim() ||
      stripHtml(post.description || "") ||
      post.title
  );
  const titleTag =
    post.seoTitle?.trim() || `${post.title} | Livre de Multas - Direito de Trânsito`;
  const socialTitle = post.seoTitle?.trim() || post.title;
  const articleWhatsappUrl = articleWhatsappHref(post.title, post.content);
  const keywords =
    post.keywords?.trim() ||
    `multa trânsito, cnh provisória, direito de trânsito, ${post.title}`;

  const jsonLdArticle = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: metaDescription,
    image: ogImage,
    url: canonicalUrl,
    datePublished: post.createdAt,
    dateModified: post.updatedAt,
    author: { "@type": "Organization", name: "Livre de Multas Oficial", url: BASE_URL },
    publisher: { "@type": "Organization", name: "Livre de Multas Oficial", logo: { "@type": "ImageObject", url: `${BASE_URL}/images/logo.png` } },
    keywords: keywords,
  };

  const jsonLdRelated =
    relatedPosts.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Leia também",
          itemListElement: relatedPosts.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: p.title,
            url: `${BASE_URL}/blog/${p.slug}`,
          })),
        }
      : null;

  return (
    <>
      <Head>
        <title>{titleTag}</title>
        <meta name="description" content={metaDescription} />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
        <link rel="canonical" href={canonicalUrl} />
        <meta name="keywords" content={keywords} />
        <meta name="author" content="Livre de Multas Oficial" />

        <meta property="og:locale" content="pt_BR" />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="Livre de Multas Oficial" />
        <meta property="og:title" content={socialTitle} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:secure_url" content={ogImage} />
        <meta property="og:image:alt" content={post.title} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="article:published_time" content={post.createdAt} />
        <meta property="article:modified_time" content={post.updatedAt} />
        <meta property="article:author" content="Livre de Multas Oficial" />
        <meta property="article:section" content="Direito de Trânsito" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={socialTitle} />
        <meta name="twitter:description" content={metaDescription} />
        <meta name="twitter:image" content={ogImage} />
        <meta name="twitter:image:alt" content={post.title} />

        <meta name="theme-color" content="#070a0f" />

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdArticle) }} />
        {jsonLdRelated ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdRelated) }}
          />
        ) : null}
      </Head>

      <div className="min-h-screen bg-blue-950 text-white overflow-x-hidden">
        <Analytics />
        <MenuComponent menuData={menu} whatsappHref={articleWhatsappUrl} />

        {/* ✅ Resolve a sobreposição do título pelo header fixo */}
        <div className="relative pt-28 md:pt-32">
          {/* Fundo premium (igual páginas internas) */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[#fec655]/10 blur-3xl" />
            <div className="absolute bottom-[-240px] right-[-160px] h-[520px] w-[520px] rounded-full bg-white/5 blur-3xl" />
          </div>

          <main className="relative py-8 md:py-12">
            {/* HERO (card premium com imagem) */}
            <header className="relative mx-auto max-w-7xl overflow-hidden px-4">
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute -left-24 top-10 h-64 w-64 rounded-full bg-[#fec655]/10 blur-3xl" />
                <div className="absolute -right-24 bottom-[-40px] h-64 w-64 rounded-full bg-white/5 blur-3xl" />
              </div>

              <div className="relative mx-auto w-full max-w-7xl px-4 grid grid-cols-1 gap-8 p-6 md:grid-cols-2 md:items-center md:p-10">
                {/* Texto */}
                <div>
                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-200">
                      Blog
                    </span>
                    <span className="inline-flex items-center rounded-full border border-[#fec655]/25 bg-[#fec655]/10 px-3 py-1 text-xs text-[#fec655]">
                      Atualizado em {formatDate(post.updatedAt)}
                    </span>
                  </div>

                  <h1 className="mt-4 font-serif text-3xl font-semibold leading-tight md:text-5xl">
                    {post.title}
                  </h1>

                  {post.subtitle ? (
                    <p className="mt-4 max-w-xl text-base leading-relaxed text-gray-200 md:text-lg">
                      {post.subtitle}
                    </p>
                  ) : (
                    <p className="mt-4 max-w-xl text-base leading-relaxed text-gray-200 md:text-lg">
                      Conteúdo informativo para orientar sua tomada de decisão e evitar perda de prazos.
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-gray-200">
                    <span className="flex items-center gap-2">
                      <FaCalendarAlt className="text-[#fec655]" />
                      Publicado em {formatDate(post.createdAt)}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-white/30" />
                    <span className="text-gray-300">
                      Por <strong className="text-white">{post.author}</strong>
                    </span>
                  </div>

                  <p className="mt-4 text-xs text-gray-400">
                    Conteúdo informativo. Cada caso deve ser analisado individualmente.
                  </p>
                </div>

                {/* Imagem: mesmo padrão da lista (fill + área com altura), para a capa não colapsar */}
                <div className="relative">
                  <div className="absolute -inset-4 rounded-[28px] bg-gradient-to-b from-[#fec655]/20 to-transparent blur-2xl" />
                  <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5">
                    <div className="relative h-[240px] w-full overflow-hidden sm:h-[320px] md:h-[400px]">
                      <Image
                        src={coverImage}
                        alt={post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover object-center"
                        priority
                      />
                    </div>
                  </div>
                </div>
              </div>
            </header>

            {/* CONTEÚDO (card premium) */}
            <section className="mx-auto mt-10 w-full max-w-3xl rounded-2xl bg-[#fbf8f3] px-5 py-8 text-[#142033] md:px-10 md:py-12">
              <article
                className="
                  prose
                  prose-base
                  md:prose-lg
                  max-w-none
                  prose-headings:font-serif
                  prose-headings:text-[#142033]
                  prose-p:text-[#3d4654]
                  prose-li:text-[#3d4654]
                  prose-strong:text-[#142033]
                  prose-a:text-[#8a6a32]
                  prose-a:no-underline
                  prose-blockquote:border-l-[#c6a15b]
                  prose-blockquote:text-[#3d4654]
                "
              >
                <div className="text-justify" dangerouslySetInnerHTML={{ __html: post.content }} />
              </article>

              <div className="mt-8 border-t border-[#e4dccf] pt-6">
                <p className="font-serif text-xl font-semibold text-[#142033] md:text-2xl">
                  Quer falar sobre o seu caso?
                </p>
                <p className="mt-2 text-sm leading-6 text-[#3d4654] md:text-base">
                  Atendimento especializado em Direito de Trânsito. Envie sua mensagem pelo WhatsApp.
                </p>
                <a
                  href={articleWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-gtm={WHATSAPP_GTM_ATTR}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1f8f4e] px-6 py-3.5 text-base font-semibold text-white shadow-md transition hover:bg-[#187a42] sm:w-auto"
                >
                  <FaWhatsapp className="h-5 w-5" aria-hidden />
                  Falar no WhatsApp
                </a>
                <p className="mt-3 text-xs leading-5 text-[#5c6570]">
                  Cada caso deve ser analisado individualmente.
                </p>
              </div>
            </section>

            <RelatedPosts posts={relatedPosts} />

            {/* CTA final discreto (combina com internas) */}
            <section className="mx-auto mt-10 w-full max-w-3xl rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-8 md:px-8">
              <h2 className="font-serif text-2xl font-semibold text-white">
                Precisa de orientação no seu caso?
              </h2>
              <p className="mt-2 text-gray-200">
                Se você tem notificações ou prazos correndo, envie no WhatsApp:
                <strong className="text-white"> foto da notificação</strong> +{" "}
                <strong className="text-white">seu nome</strong> +{" "}
                <strong className="text-white">cidade</strong>.
              </p>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <a
                  href={articleWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-full bg-[#25D366] px-7 py-3 font-bold text-white shadow-lg transition hover:brightness-110"
                >
                  Falar no WhatsApp
                </a>
                <a
                  href="/#atuacao"
                  className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-7 py-3 font-semibold text-white transition hover:bg-white/10"
                >
                  Ver atuações
                </a>
              </div>

              <p className="mt-3 text-xs text-gray-400">
                Atendimento sem compromisso. Cada caso depende de documentos e análise técnica.
              </p>
            </section>

            <div className="my-10">
              <Blog />
            </div>
          </main>
        </div>

        <Footer menuData={menu} whatsappHref={articleWhatsappUrl} />
      </div>
    </>
  );
}
