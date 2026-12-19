import prisma from "../../lib/prisma";
import { createPublicBlogAliasResolver } from "./slug";

// Cache is local to a function instance. TTL bounds cross-instance staleness;
// the detail route rechecks the target is still public before redirecting.
const resolver = createPublicBlogAliasResolver(() =>
  prisma.blog.findMany({
    where: { publico: true },
    select: { id: true, title: true, slug: true },
  })
);

export const resolvePublicBlogAlias = (requested: string) => resolver.resolve(requested);
export const invalidatePublicBlogAliases = () => resolver.invalidate();
