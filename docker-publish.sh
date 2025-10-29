#!/bin/bash

# ========================================
# Script de Build e Push Docker - Linux/Mac
# Sistema de Manutenção Hospitalar
# ========================================

set -e  # Parar em caso de erro

# Configurações
DOCKER_USERNAME="$1"
IMAGE_NAME="hospital-maintenance-system"
REGISTRY="docker.io"

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Docker Build e Push - Linux/Mac${NC}"
echo -e "${BLUE}  Sistema de Manutenção Hospitalar${NC}"
echo -e "${BLUE}========================================${NC}"
echo

# Verificar se o username foi fornecido
if [ -z "$DOCKER_USERNAME" ]; then
    echo -e "${RED}❌ Erro: Username do Docker Hub não fornecido${NC}"
    echo -e "${YELLOW}Uso: ./docker-publish.sh [USERNAME] [VERSION_TYPE]${NC}"
    echo -e "${YELLOW}Exemplo: ./docker-publish.sh meuuser patch${NC}"
    exit 1
fi

# Tipo de versão (patch por padrão)
VERSION_TYPE="${2:-patch}"

echo -e "${BLUE}🔧 Configurações:${NC}"
echo "  Username: $DOCKER_USERNAME"
echo "  Imagem: $IMAGE_NAME"
echo "  Tipo de versão: $VERSION_TYPE"
echo

# Verificar se o Docker está rodando
echo -e "${BLUE}🐳 Verificando Docker...${NC}"
if ! docker version >/dev/null 2>&1; then
    echo -e "${RED}❌ Docker não está rodando ou não está instalado${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Docker está funcionando${NC}"

# Verificar se o Node.js está disponível
echo -e "${BLUE}📦 Verificando Node.js...${NC}"
if ! command -v node >/dev/null 2>&1; then
    echo -e "${RED}❌ Node.js não encontrado${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Node.js disponível${NC}"

# Incrementar versão
echo -e "${BLUE}🔢 Incrementando versão...${NC}"
if ! node version.js increment "$VERSION_TYPE"; then
    echo -e "${RED}❌ Erro ao incrementar versão${NC}"
    exit 1
fi

# Obter nova versão
NEW_VERSION=$(node version.js get)
echo -e "${GREEN}✅ Nova versão: $NEW_VERSION${NC}"

# Definir tags
TAG_LATEST="$REGISTRY/$DOCKER_USERNAME/$IMAGE_NAME:latest"
TAG_VERSION="$REGISTRY/$DOCKER_USERNAME/$IMAGE_NAME:v$NEW_VERSION"
TAG_MAJOR="$REGISTRY/$DOCKER_USERNAME/$IMAGE_NAME:v1"

echo -e "${BLUE}🏷️  Tags que serão criadas:${NC}"
echo "  - $TAG_LATEST"
echo "  - $TAG_VERSION"
echo "  - $TAG_MAJOR"
echo

# Fazer login no Docker Hub
echo -e "${BLUE}🔐 Fazendo login no Docker Hub...${NC}"
echo -e "${YELLOW}Por favor, insira suas credenciais:${NC}"
if ! docker login "$REGISTRY"; then
    echo -e "${RED}❌ Falha no login do Docker Hub${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Login realizado com sucesso${NC}"

# Build da imagem
echo -e "${BLUE}🔨 Construindo imagem Docker...${NC}"
echo -e "${YELLOW}Isso pode levar alguns minutos...${NC}"
if ! docker build --target production -t "$TAG_LATEST" -t "$TAG_VERSION" -t "$TAG_MAJOR" .; then
    echo -e "${RED}❌ Falha no build da imagem${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Imagem construída com sucesso${NC}"

# Verificar tamanho da imagem
echo -e "${BLUE}📊 Informações da imagem:${NC}"
docker images "$DOCKER_USERNAME/$IMAGE_NAME"

# Push das imagens
echo -e "${BLUE}📤 Enviando imagens para o Docker Hub...${NC}"

echo -e "${YELLOW}Enviando tag latest...${NC}"
if ! docker push "$TAG_LATEST"; then
    echo -e "${RED}❌ Falha no push da tag latest${NC}"
    exit 1
fi

echo -e "${YELLOW}Enviando tag versioned...${NC}"
if ! docker push "$TAG_VERSION"; then
    echo -e "${RED}❌ Falha no push da tag versioned${NC}"
    exit 1
fi

echo -e "${YELLOW}Enviando tag major...${NC}"
if ! docker push "$TAG_MAJOR"; then
    echo -e "${RED}❌ Falha no push da tag major${NC}"
    exit 1
fi

echo
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✅ SUCESSO! Imagem publicada no Docker Hub${NC}"
echo -e "${GREEN}========================================${NC}"
echo
echo -e "${BLUE}📋 Resumo:${NC}"
echo "  Versão: v$NEW_VERSION"
echo "  Imagens disponíveis:"
echo "  - $TAG_LATEST"
echo "  - $TAG_VERSION"
echo "  - $TAG_MAJOR"
echo
echo -e "${BLUE}🚀 Para usar a imagem:${NC}"
echo "  docker pull $DOCKER_USERNAME/$IMAGE_NAME:latest"
echo "  docker run -p 4150:4150 $DOCKER_USERNAME/$IMAGE_NAME:latest"
echo
echo -e "${YELLOW}📖 Consulte DOCKER-HUB.md para instruções completas${NC}"