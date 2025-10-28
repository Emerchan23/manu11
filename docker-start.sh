#!/bin/bash

# Script para iniciar o sistema com Docker

echo "🐳 Iniciando Sistema de Manutenção Hospitalar com Docker..."
echo ""

# Verificar se Docker está instalado
if ! command -v docker &> /dev/null; then
    echo "❌ Docker não está instalado. Por favor, instale o Docker primeiro."
    exit 1
fi

# Verificar se Docker Compose está instalado
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose não está instalado. Por favor, instale o Docker Compose primeiro."
    exit 1
fi

echo "✅ Docker e Docker Compose encontrados"
echo ""

# Parar containers existentes se estiverem rodando
echo "🛑 Parando containers existentes..."
docker-compose down

echo ""
echo "🏗️  Construindo e iniciando containers..."
echo "   - Container 1: XAMPP com MariaDB (porta 3306)"
echo "   - Container 2: Sistema de Manutenção (porta 4150)"
echo ""

# Construir e iniciar os containers
docker-compose up --build -d

echo ""
echo "⏳ Aguardando containers iniciarem..."
sleep 10

# Verificar status dos containers
echo ""
echo "📊 Status dos containers:"
docker-compose ps

echo ""
echo "🎉 Sistema iniciado com sucesso!"
echo ""
echo "📍 Acessos disponíveis:"
echo "   🌐 Sistema de Manutenção: http://localhost:4150"
echo "   🗄️  phpMyAdmin (XAMPP): http://localhost:8080/phpmyadmin"
echo "   🔌 MariaDB: localhost:3306"
echo ""
echo "📝 Para parar o sistema: docker-compose down"
echo "📝 Para ver logs: docker-compose logs -f"
echo ""