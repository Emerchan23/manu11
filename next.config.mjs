/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  trailingSlash: false,
  
  // ⚠️ CORREÇÃO CRÍTICA: Configurações para resolver problemas de roteamento
  // Remover rewrites desnecessários que podem causar loops de redirect
  async rewrites() {
    return []
  },

  // Migrado de experimental.serverComponentsExternalPackages para serverExternalPackages
  serverExternalPackages: ['mysql2'],
  
  // Configuração do Turbopack para Next.js 16
  turbopack: {
    // Configuração vazia para silenciar o warning
  },
}

export default nextConfig