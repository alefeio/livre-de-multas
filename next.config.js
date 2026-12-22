/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
    ],
  },

  async redirects() {
    return [
      {
        source: '/',
        has: [{ type: 'host', value: 'livre-de-multas.vercel.app' }],
        destination: 'https://www.livredemultasoficial.com.br/',
        statusCode: 301,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'livre-de-multas.vercel.app' }],
        destination: 'https://www.livredemultasoficial.com.br/:path*',
        statusCode: 301,
      },
      {
        source: '/blog/multa-na-cnh-provisria-quando-voc-pode-perder-a-habilitacao',
        destination: '/blog/multa-na-cnh-provisoria-quando-voce-pode-perder-a-habilitacao',
        statusCode: 301,
      },
      {
        source: '/blog/multa-na-cnh-provisria-quando-voc-pode-perder-a-habilitacao/',
        destination: '/blog/multa-na-cnh-provisoria-quando-voce-pode-perder-a-habilitacao',
        statusCode: 301,
      },
    ];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'livre-de-multas.vercel.app' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
  
  // Configuração para o Webpack tradicional
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        fs: false,
        async_hooks: false,
      };
    }
    return config;
  },

  experimental: {
    // RESOLUÇÃO DO ERRO: Adiciona suporte ao Turbopack espelhando as travas do Webpack
    turbopack: {
      resolveAlias: {
        fs: false,
        async_hooks: false,
      },
    },
    // Otimização para pacotes que devem rodar apenas no servidor (Prisma, Auth, etc)
    serverExternalPackages: ['@prisma/client', 'resend', '@auth/prisma-adapter'],
  },
};

module.exports = nextConfig;
