# Use Node.js 22 LTS como base (atualizado)
FROM node:22-alpine AS base

# Instalar dependências do sistema necessárias
RUN apk add --no-cache \
    curl \
    bash \
    && rm -rf /var/cache/apk/*

# Definir diretório de trabalho
WORKDIR /app

# Copiar arquivos de dependências
COPY package.json package-lock.json ./

# Instalar dependências
RUN npm ci

# Criar diretórios necessários
RUN mkdir -p public/uploads public/uploads/logos logs

# Expor porta 4150
EXPOSE 4150

# Stage para desenvolvimento
FROM base AS development
ENV NODE_ENV=development
ENV PORT=4150
# Copiar código fonte (será sobrescrito pelo volume em desenvolvimento)
COPY . .

# Build será feito no startup para evitar problemas de dependências durante o build
# RUN npm run build

CMD ["npm", "run", "dev"]

# Stage para produção
FROM base AS production
ENV NODE_ENV=production
ENV PORT=4150

# Copiar código fonte
COPY . .

# Build da aplicação Next.js
RUN npm run build

# Verificar se o build foi criado
RUN ls -la .next/ || echo "Build não encontrado"

# Limpar cache de desenvolvimento
RUN npm prune --production && \
    rm -rf .next/cache && \
    rm -rf node_modules/.cache

# Criar usuário não-root para segurança
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

# Definir permissões corretas
RUN chown -R nextjs:nodejs /app
USER nextjs

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:4150/api/health || exit 1

# Comando de inicialização
CMD ["sh", "-c", "PORT=4150 npm start"]