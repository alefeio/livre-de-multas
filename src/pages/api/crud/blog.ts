import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]";
import prisma from '../../../../lib/prisma'; // ATENÇÃO: Mantenha o caminho correto para o seu prisma.ts
import { slugify } from '../../../lib/slug';
import { invalidatePublicBlogAliases } from '../../../lib/blogSlugSync';
import { setPrivateNoStore, setPublicContentCache } from '../../../lib/publicCache';

/**
 * Gera um slug único verificando o banco de dados e adicionando um sufixo numérico se necessário.
 * @param title O título base para o slug.
 * @param currentId O ID do post atual (usado apenas no PUT para ignorar o próprio post).
 */
const generateUniqueSlug = async (title: string, currentId?: string): Promise<string> => {
    const baseSlug = slugify(title) || "artigo";
    let uniqueSlug = baseSlug;
    let counter = 1;

    while (true) {
        // Tenta encontrar um post que já use este slug (e que não seja o post atual, se houver)
        const existingPost = await prisma.blog.findFirst({
            where: {
                slug: uniqueSlug,
                // No PUT, ignora o ID do post que está sendo atualizado
                ...(currentId && { id: { not: currentId } })
            },
            select: { id: true }
        });

        if (!existingPost) {
            // Se nenhum post for encontrado com este slug, ele é único.
            return uniqueSlug;
        }

        // Se encontrou, incrementa o contador e tenta o próximo slug (ex: "titulo-do-post-2")
        counter++;
        uniqueSlug = `${baseSlug}-${counter}`;
    }
};


export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const { method } = req;
    setPrivateNoStore(res);
    
    // ... LOGS DE DEPURACAO GERAIS ...
    console.log(`\n--- [API /api/crud/blog] INICIO DA REQUISICAO ---`);
    console.log(`[API /api/crud/blog] Método: ${method}`);
    console.log(`[API /api/crud/blog] Requisição Host: ${req.headers.host}`);
    console.log(`[API /api/crud/blog] Requisição Origin: ${req.headers.origin}`);
    console.log(`--- [API /api/crud/blog] FIM DOS LOGS GERAIS ---\n`);

    // Lógica para lidar com a requisição GET
    if (method === 'GET') {
        try {
            const isAdminRequest = req.query.admin === 'true';
            let where: { publico?: boolean } = { publico: true };

            if (isAdminRequest) {
                const session = await getServerSession(req, res, authOptions);
                if (!session || (session.user as any)?.role !== 'ADMIN') {
                    return res.status(401).json({
                        success: false,
                        message: 'Acesso não autorizado. Apenas administradores podem listar todos os posts.',
                    });
                }
                // Admin: retorna todos os posts (públicos e rascunhos)
                where = {};
            }

            const posts = await prisma.blog.findMany({
                where,
                include: {
                    items: true,
                },
                orderBy: {
                    order: 'asc',
                },
            });
            console.log(`[API /api/crud/blog] GET executado (admin=${isAdminRequest}). ${posts.length} posts encontrados.`);
            if (isAdminRequest) return res.status(200).json({ success: true, posts });
            // Public reads never normalize or update stored slugs. Null slugs retain an ID route.
            setPublicContentCache(res);
            return res.status(200).json({ success: true, posts: posts.map(post => ({ ...post, slug: post.slug || post.id })) });
        } catch (e: any) {
            console.error("[API /api/crud/blog] Erro ao buscar posts:", e);
            return res.status(500).json({ success: false, message: e.message });
        }
    }

    // Para POST, PUT, DELETE, exigimos autenticação ADMIN
    const session = await getServerSession(req, res, authOptions);

    console.log(`[API /api/crud/blog] Sessão Recebida para ${method} (JSON):`, JSON.stringify(session, null, 2));
    if (!session || (session.user as any)?.role !== 'ADMIN') {
        console.warn(`[API /api/crud/blog] Acesso NEGADO para ${method}. Motivo: ${!session ? 'Sessão Ausente' : `Role: ${(session?.user as any)?.role} (não é ADMIN)`}`);
        return res.status(401).json({ success: false, message: 'Acesso não autorizado. Apenas administradores podem gerenciar posts do blog.' });
    }

    switch (method) {
        case 'POST':
            try {
                const { title, subtitle, description, seoTitle, metaDescription, keywords, relatedSlugs, publico, items } = req.body;
                
                if (!title) {
                    return res.status(400).json({ success: false, message: 'O campo "title" é obrigatório.' });
                }
                
                if (items && !Array.isArray(items)) {
                    return res.status(400).json({ success: false, message: 'Items deve ser um array.' });
                }

                const slugsRelacionados = Array.isArray(relatedSlugs)
                    ? relatedSlugs.filter((s: unknown) => typeof s === 'string' && s.trim()).slice(0, 8)
                    : [];

                // 🌟 NOVO: Gera e verifica a unicidade do slug
                const slug = await generateUniqueSlug(title);
                console.log(`[API /api/crud/blog] Novo Slug gerado: ${slug}`);

                // Novo post sempre entra com order 0; existentes passam a 1, 2, 3...
                const existingPosts = await prisma.blog.findMany({
                    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
                    select: { id: true },
                });

                const novoPost = await prisma.$transaction(async (tx) => {
                    // Reorganiza posts existentes em sequência a partir de 1
                    for (let i = 0; i < existingPosts.length; i++) {
                        await tx.blog.update({
                            where: { id: existingPosts[i].id },
                            data: { order: i + 1 },
                        });
                    }

                    return tx.blog.create({
                        data: {
                            title,
                            slug,
                            subtitle,
                            description,
                            seoTitle: typeof seoTitle === "string" && seoTitle.trim() ? seoTitle.trim() : null,
                            metaDescription: metaDescription || null,
                            keywords: keywords || null,
                            relatedSlugs: slugsRelacionados,
                            order: 0,
                            publico: publico ?? false,
                            items: {
                                createMany: {
                                    data: items?.map((item: any) => ({
                                        detalhes: item.detalhes,
                                        img: item.img,
                                    })) ?? [],
                                },
                            },
                        },
                    });
                });

                console.log(`[API /api/crud/blog] POST executado. Novo post ${novoPost.id} criado com order 0. ${existingPosts.length} posts reordenados.`);
                invalidatePublicBlogAliases();
                res.status(201).json({ success: true, post: novoPost });
            } catch (e: any) {
                console.error("[API /api/crud/blog] Erro ao criar post:", e);
                res.status(500).json({ success: false, message: e.message });
            }
            break;

        case 'PUT':
            try {
                const { id, title, subtitle, description, seoTitle, metaDescription, keywords, relatedSlugs, order, publico, items } = req.body;
                
                if (!id) {
                    return res.status(400).json({ success: false, message: 'O ID do post é obrigatório para atualização.' });
                }

                if (items && !Array.isArray(items)) {
                    return res.status(400).json({ success: false, message: 'Items deve ser um array.' });
                }

                const slugsRelacionados = Array.isArray(relatedSlugs)
                    ? relatedSlugs.filter((s: unknown) => typeof s === 'string' && s.trim()).slice(0, 8)
                    : [];
                
                const existingPost = await prisma.blog.findUnique({
                    where: { id },
                    select: { id: true, slug: true, title: true },
                });
                if (!existingPost) {
                    return res.status(404).json({ success: false, message: 'Post não encontrado.' });
                }

                // O slug fica travado na edição. Título novo só gera endereço na criação.
                let lockedSlug = existingPost.slug;
                if (!lockedSlug) {
                    lockedSlug = await generateUniqueSlug(existingPost.title || title || "artigo", id);
                    console.log(`[API /api/crud/blog] Slug ausente preenchido no PUT: ${lockedSlug}`);
                } else {
                    console.log(`[API /api/crud/blog] Slug mantido no PUT: ${lockedSlug}`);
                }

                // Remove as fotos existentes (como já estava)
                await prisma.blogFoto.deleteMany({
                    where: { blogId: id },
                });

                const postAtualizado = await prisma.blog.update({
                    where: { id },
                    data: {
                        title,
                        slug: lockedSlug,
                        subtitle,
                        description,
                        seoTitle: typeof seoTitle === "string" && seoTitle.trim() ? seoTitle.trim() : null,
                        metaDescription: metaDescription || null,
                        keywords: keywords || null,
                        relatedSlugs: slugsRelacionados,
                        order,
                        publico: publico ?? false,
                        items: {
                            createMany: {
                                data: items?.map((item: any) => ({
                                    detalhes: item.detalhes,
                                    img: item.img,
                                })) ?? [],
                            },
                        },
                    },
                });
                console.log(`[API /api/crud/blog] PUT executado. Post ${id} atualizado.`);
                invalidatePublicBlogAliases();
                res.status(200).json({ success: true, post: postAtualizado });
            } catch (e: any) {
                console.error("[API /api/crud/blog] Erro ao atualizar post:", e);
                res.status(500).json({ success: false, message: e.message });
            }
            break;

        case 'DELETE':
            // ... (Lógica DELETE inalterada)
            try {
                const { id, isItem } = req.body;
                if (isItem) {
                    await prisma.blogFoto.delete({ where: { id } });
                    console.log(`[API /api/crud/blog] DELETE executado. BlogFoto ${id} excluída.`);
                    res.status(200).json({ success: true, message: "Foto do Blog excluída com sucesso." });
                } else {
                    await prisma.blogFoto.deleteMany({ where: { blogId: id } }); 
                    await prisma.blog.delete({ where: { id } });
                    console.log(`[API /api/crud/blog] DELETE executado. Post ${id} excluído.`);
                    invalidatePublicBlogAliases();
                    res.status(200).json({ success: true, message: "Post do Blog excluído com sucesso." });
                }
            } catch (e: any) {
                console.error("[API /api/crud/blog] Erro ao deletar post:", e);
                res.status(500).json({ success: false, message: e.message });
            }
            break;

        default:
            res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
            res.status(405).end(`Method ${method} Not Allowed`);
    }
}
