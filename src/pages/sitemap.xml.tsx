import { GetServerSideProps } from "next";
import prisma from "../../lib/prisma";
import { setPublicContentCache } from "../lib/publicCache";
import {
  SITE_ORIGIN,
  STATIC_SITEMAP_PATHS,
  blogPostSitemapUrl,
  buildSitemapXml,
} from "../lib/sitemap";

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const posts = await prisma.blog.findMany({
    where: { publico: true, slug: { not: null } },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });

  const urls = [
    ...STATIC_SITEMAP_PATHS.map((path) => ({ loc: `${SITE_ORIGIN}${path === "/" ? "/" : path}` })),
    ...posts
      .filter((post) => post.slug)
      .map((post) => blogPostSitemapUrl(post.slug as string, post.updatedAt)),
  ];

  setPublicContentCache(res);
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.write(buildSitemapXml(urls));
  res.end();
  return { props: {} };
};

export default function SitemapXml() {
  return null;
}
