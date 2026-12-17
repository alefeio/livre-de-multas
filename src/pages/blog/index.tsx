// pages/index.tsx
import { PrismaClient } from '@prisma/client';
import { GetServerSideProps } from 'next';
import Head from 'next/head';
import { Menu as MenuComponent } from 'components/Menu';
import { Analytics } from "@vercel/analytics/next";
import {
    HomePageProps,
    ColecaoProps,
    MenuData,
    // Importa apenas LinkItem, não o tipo MenuProps da página
    LinkItem
} from '../../types/index';
import { useState } from 'react';
import { AiOutlineClose } from 'react-icons/ai';
import Footer from 'components/Footer';
import Cases from 'components/Cases';
import HeroSliderAreas from 'components/HeroSliderAreas';
import Blog from 'components/Blog';

// FUNÇÃO SLUGIFY
function slugify(text: string): string {
    return text.toString().toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]+/g, '')
        .replace(/--+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
}

const prisma = new PrismaClient();

export const getServerSideProps: GetServerSideProps<HomePageProps> = async () => {
    try {
        const [banners, menus, testimonials, faqs, colecoes] = await Promise.all([
            prisma.banner.findMany(),
            prisma.menu.findMany(),
            prisma.testimonial.findMany({ orderBy: { createdAt: 'desc' } }),
            prisma.fAQ.findMany({ orderBy: { pergunta: 'asc' } }),
            prisma.colecao.findMany({
                orderBy: {
                    order: 'asc',
                },
                include: {
                    items: {
                        orderBy: [
                            { view: 'desc' },
                            { like: 'desc' },
                        ],
                    },
                },
            }),
        ]);

        // 1. Mapeamento para remover 'null' e usar 'undefined'
        const mappedTestimonials = testimonials.map((t: any) => ({
            ...t,
            // Se t.avatarUrl for null, usamos undefined. Se for string, usamos a string.
            avatarUrl: t.avatarUrl ?? undefined, 
        }));
        
        const colecoesComSlugs: ColecaoProps[] = colecoes.map((colecao: any) => ({
            ...colecao,
            slug: slugify(colecao.title),
            items: colecao.items.map((item: any) => ({
                ...item,
                slug: slugify(`${item.productMark}-${item.productModel}-${item.cor}`),
            }))
        }));

        const rawMenu: any | null = menus.length > 0 ? menus[0] : null;

        // O tipo do formattedMenu agora corresponde à estrutura esperada
        let formattedMenu: MenuData | null = null;
        if (rawMenu && rawMenu.links && Array.isArray(rawMenu.links)) {
            const links: LinkItem[] = rawMenu.links.map((link: any) => ({
                id: link.id,
                text: link.text,
                url: link.url,
            }));

            formattedMenu = {
                logoUrl: rawMenu.logoUrl || '/images/logo.png',
                links: links,
            };
        }

        return {
            props: {
                banners: JSON.parse(JSON.stringify(banners)),
                // Passa o objeto formatado diretamente para a prop 'menu'
                menu: JSON.parse(JSON.stringify(formattedMenu)),
                // 2. Passa os testimonials mapeados e serializados
                testimonials: JSON.parse(JSON.stringify(mappedTestimonials)),
                faqs: JSON.parse(JSON.stringify(faqs)),
                colecoes: JSON.parse(JSON.stringify(colecoesComSlugs)),
            },
        };
    } catch (error) {
        console.error("Erro ao buscar dados do banco de dados:", error);
        return {
            props: {
                banners: [],
                menu: null,
                testimonials: [],
                faqs: [],
                colecoes: [],
            },
        };
    } finally {
        await prisma.$disconnect();
    }
};

const BLOG_BASE = "https://www.livredemultasoficial.com.br/blog";
const SHARE_IMAGE = "https://www.livredemultasoficial.com.br/images/banner03.png";

export default function PageBlog({ menu }: HomePageProps) {
    const title = "Artigos sobre Multas e Direito de Trânsito | Blog Livre de Multas";
    const description = "Leia artigos sobre defesa de multas, CNH provisória, recurso de multa, bafômetro, suspensão da CNH e direito de trânsito. Orientações em linguagem clara pela Livre de Multas Belém.";
    const keywords = "blog direito de trânsito, artigos multa trânsito, cnh provisória, recurso de multa, defesa multa belém, livré de multas blog";

    const jsonLdBlog = {
        "@context": "https://schema.org",
        "@type": "Blog",
        name: "Blog Livre de Multas",
        description,
        url: BLOG_BASE,
        publisher: { "@type": "Organization", name: "Livre de Multas Oficial", url: "https://www.livredemultasoficial.com.br" },
    };

    const [showExitModal, setShowExitModal] = useState(false);

    return (
        <>
            <Head>
                <title>{title}</title>
                <meta name="description" content={description} />
                <meta name="robots" content="index, follow, max-image-preview:large" />
                <link rel="canonical" href={BLOG_BASE} />
                <meta name="keywords" content={keywords} />
                <meta name="author" content="Livre de Multas Oficial" />

                <meta property="og:locale" content="pt_BR" />
                <meta property="og:type" content="website" />
                <meta property="og:site_name" content="Livre de Multas Oficial" />
                <meta property="og:title" content={title} />
                <meta property="og:description" content={description} />
                <meta property="og:url" content={BLOG_BASE} />
                <meta property="og:image" content={SHARE_IMAGE} />
                <meta property="og:image:secure_url" content={SHARE_IMAGE} />
                <meta property="og:image:alt" content="Blog Livre de Multas - Direito de Trânsito" />

                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={title} />
                <meta name="twitter:description" content={description} />
                <meta name="twitter:image" content={SHARE_IMAGE} />

                <meta name="theme-color" content="#070a0f" />

                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBlog) }} />

                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
                <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet" />
            </Head>

            <div className="min-h-screen">
                <Analytics />
                <MenuComponent menuData={menu} />
                <main className="mx-auto max-w-full bg-[#101826] pt-28 md:pt-32">
                    <header className="mx-auto max-w-7xl px-5 pb-10 text-center sm:px-6 md:px-10 md:pb-12">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e4c98a]">Blog</p>
                        <h1 className="mt-3 font-serif text-3xl font-semibold text-white md:text-5xl">
                            Artigos sobre Multas e Direito de Trânsito
                        </h1>
                        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-white/70">
                            Leia artigos sobre defesa de multas, CNH provisória, recurso de multa, bafômetro, suspensão da CNH e direito de trânsito.
                        </p>
                    </header>
                    <div className="mx-auto max-w-7xl px-5 pb-16 sm:px-6 md:px-10 md:pb-24">
                        <Blog perPage={9} />
                    </div>
                    <Footer menuData={menu} />
                </main>
            </div>

            {/* Modal de Saída */}
            {showExitModal && (
                <div
                    className="fixed inset-0 z-[110] flex items-center justify-center bg-blue-950 bg-opacity-70 backdrop-blur-sm"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setShowExitModal(false);
                        }
                    }}
                >
                    <div
                        className="bg-primary-dark relative rounded-lg shadow-xl p-6 m-4 max-w-lg w-full transform transition-all duration-300 scale-100"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Botão de fechar */}
                        <button
                            onClick={() => setShowExitModal(false)}
                            className="absolute top-2 right-2 text-white hover:text-gray-600 transition-colors"
                            aria-label="Fechar"
                        >
                            <AiOutlineClose size={24} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}