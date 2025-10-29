# 🐳 Docker Hub - Sistema de Manutenção Hospitalar

Este documento contém todas as informações necessárias para construir, publicar e usar a imagem Docker do Sistema de Manutenção Hospitalar no Docker Hub.

## 📋 Índice

- [Pré-requisitos](#pré-requisitos)
- [Build e Publicação](#build-e-publicação)
- [Uso da Imagem](#uso-da-imagem)
- [Variáveis de Ambiente](#variáveis-de-ambiente)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## 🔧 Pré-requisitos

### Software Necessário
- **Docker** 20.10+ instalado e rodando
- **Node.js** 18+ (para scripts de versionamento)
- **Conta no Docker Hub** com permissões de push

### Verificação
```bash
# Verificar Docker
docker --version
docker info

# Verificar Node.js
node --version
npm --version
```

## 🚀 Build e Publicação

### 1. Configuração Inicial

Primeiro, faça login no Docker Hub:
```bash
docker login
```

### 2. Scripts Automatizados

#### Windows
```cmd
# Build e push com incremento automático de versão
docker-publish.bat SEU_USERNAME_DOCKERHUB

# Especificar tipo de versão (patch, minor, major)
docker-publish.bat SEU_USERNAME_DOCKERHUB minor
```

#### Linux/Mac
```bash
# Dar permissão de execução
chmod +x docker-publish.sh

# Build e push com incremento automático de versão
./docker-publish.sh SEU_USERNAME_DOCKERHUB

# Especificar tipo de versão (patch, minor, major)
./docker-publish.sh SEU_USERNAME_DOCKERHUB minor
```

### 3. Versionamento Manual

```bash
# Ver versão atual
node version.js get

# Incrementar versão
node version.js increment patch   # 1.0.0 → 1.0.1
node version.js increment minor   # 1.0.1 → 1.1.0
node version.js increment major   # 1.1.0 → 2.0.0

# Definir versão específica
node version.js set 2.5.0
```

### 4. Build Manual

```bash
# Build da imagem
docker build --target production -t SEU_USERNAME/hospital-maintenance-system:latest .

# Tag com versão
docker tag SEU_USERNAME/hospital-maintenance-system:latest SEU_USERNAME/hospital-maintenance-system:v1.0.0

# Push para Docker Hub
docker push SEU_USERNAME/hospital-maintenance-system:latest
docker push SEU_USERNAME/hospital-maintenance-system:v1.0.0
```

## 📦 Uso da Imagem

### 1. Pull da Imagem

```bash
# Última versão
docker pull SEU_USERNAME/hospital-maintenance-system:latest

# Versão específica
docker pull SEU_USERNAME/hospital-maintenance-system:v1.0.0
```

### 2. Execução Simples

```bash
# Execução básica
docker run -p 4150:4150 SEU_USERNAME/hospital-maintenance-system:latest

# Com variáveis de ambiente
docker run -p 4150:4150 \
  -e DB_HOST=seu-banco.com \
  -e DB_USER=usuario \
  -e DB_PASSWORD=senha \
  SEU_USERNAME/hospital-maintenance-system:latest
```

### 3. Docker Compose

Crie um arquivo `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  app:
    image: SEU_USERNAME/hospital-maintenance-system:latest
    ports:
      - "4150:4150"
    environment:
      - NODE_ENV=production
      - DB_HOST=mariadb
      - DB_USER=maintenance_user
      - DB_PASSWORD=sua_senha_segura
      - DB_NAME=hospital_maintenance
      - JWT_SECRET=seu_jwt_secret_muito_seguro
      - ENCRYPTION_KEY=sua_chave_de_criptografia_segura
    depends_on:
      - mariadb
    restart: unless-stopped

  mariadb:
    image: mariadb:10.11
    environment:
      - MYSQL_ROOT_PASSWORD=senha_root_segura
      - MYSQL_DATABASE=hospital_maintenance
      - MYSQL_USER=maintenance_user
      - MYSQL_PASSWORD=sua_senha_segura
    volumes:
      - mariadb_data:/var/lib/mysql
    restart: unless-stopped

volumes:
  mariadb_data:
```

Execute com:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

## 🔐 Variáveis de Ambiente

### Obrigatórias

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `DB_HOST` | Host do banco de dados | `localhost` ou `mariadb` |
| `DB_USER` | Usuário do banco | `maintenance_user` |
| `DB_PASSWORD` | Senha do banco | `senha_segura_123` |
| `DB_NAME` | Nome do banco | `hospital_maintenance` |
| `JWT_SECRET` | Chave secreta JWT | `jwt_secret_muito_seguro_aqui` |
| `ENCRYPTION_KEY` | Chave de criptografia | `chave_criptografia_64_chars` |

### Opcionais

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `NODE_ENV` | Ambiente de execução | `production` |
| `PORT` | Porta da aplicação | `4150` |
| `DB_PORT` | Porta do banco | `3306` |
| `MAX_FILE_SIZE` | Tamanho máximo de upload | `10485760` (10MB) |
| `UPLOAD_DIR` | Diretório de uploads | `/app/public/uploads` |

### Exemplo Completo

```bash
docker run -p 4150:4150 \
  -e NODE_ENV=production \
  -e PORT=4150 \
  -e DB_HOST=seu-banco.exemplo.com \
  -e DB_PORT=3306 \
  -e DB_USER=maintenance_user \
  -e DB_PASSWORD=sua_senha_muito_segura \
  -e DB_NAME=hospital_maintenance \
  -e JWT_SECRET=seu_jwt_secret_de_pelo_menos_32_caracteres \
  -e ENCRYPTION_KEY=sua_chave_de_criptografia_de_64_caracteres_aqui \
  -e NEXTAUTH_URL=https://seu-dominio.com \
  -v /caminho/local/uploads:/app/public/uploads \
  SEU_USERNAME/hospital-maintenance-system:latest
```

## 🌐 Deployment

### 1. Servidor VPS/Cloud

```bash
# 1. Instalar Docker no servidor
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# 2. Criar diretório para a aplicação
mkdir -p /opt/hospital-maintenance
cd /opt/hospital-maintenance

# 3. Criar arquivo de ambiente
cat > .env << EOF
NODE_ENV=production
DB_HOST=seu-banco.com
DB_USER=maintenance_user
DB_PASSWORD=sua_senha_segura
DB_NAME=hospital_maintenance
JWT_SECRET=seu_jwt_secret_muito_seguro
ENCRYPTION_KEY=sua_chave_de_criptografia
NEXTAUTH_URL=https://seu-dominio.com
EOF

# 4. Executar container
docker run -d \
  --name hospital-maintenance \
  --restart unless-stopped \
  -p 4150:4150 \
  --env-file .env \
  -v /opt/hospital-maintenance/uploads:/app/public/uploads \
  SEU_USERNAME/hospital-maintenance-system:latest
```

### 2. Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name seu-dominio.com;
    
    location / {
        proxy_pass http://localhost:4150;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 3. Systemd Service (Opcional)

Crie `/etc/systemd/system/hospital-maintenance.service`:

```ini
[Unit]
Description=Hospital Maintenance System
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
ExecStart=/usr/bin/docker run -d \
  --name hospital-maintenance \
  --restart unless-stopped \
  -p 4150:4150 \
  --env-file /opt/hospital-maintenance/.env \
  -v /opt/hospital-maintenance/uploads:/app/public/uploads \
  SEU_USERNAME/hospital-maintenance-system:latest
ExecStop=/usr/bin/docker stop hospital-maintenance
ExecStopPost=/usr/bin/docker rm hospital-maintenance

[Install]
WantedBy=multi-user.target
```

Ativar:
```bash
sudo systemctl enable hospital-maintenance
sudo systemctl start hospital-maintenance
```

## 🔍 Troubleshooting

### Problemas Comuns

#### 1. Erro de Conexão com Banco
```bash
# Verificar se o banco está acessível
docker run --rm -it mariadb:10.11 mysql -h SEU_HOST -u SEU_USER -p

# Verificar logs do container
docker logs hospital-maintenance
```

#### 2. Erro de Permissões de Upload
```bash
# Verificar permissões do diretório
ls -la /caminho/para/uploads

# Corrigir permissões
sudo chown -R 1001:1001 /caminho/para/uploads
sudo chmod -R 755 /caminho/para/uploads
```

#### 3. Erro de Memória
```bash
# Executar com limite de memória
docker run --memory=1g --memory-swap=2g \
  -p 4150:4150 \
  SEU_USERNAME/hospital-maintenance-system:latest
```

#### 4. Verificar Health Check
```bash
# Verificar status do container
docker ps

# Testar endpoint de saúde
curl http://localhost:4150/api/health
```

### Logs e Monitoramento

```bash
# Ver logs em tempo real
docker logs -f hospital-maintenance

# Ver últimas 100 linhas
docker logs --tail 100 hospital-maintenance

# Estatísticas do container
docker stats hospital-maintenance
```

## 📊 Informações da Imagem

- **Base**: Node.js 22 Alpine
- **Tamanho**: ~200MB (otimizada)
- **Porta**: 4150
- **Usuário**: nextjs (não-root)
- **Health Check**: `/api/health`
- **Multi-stage**: Sim (development/production)

## 🔄 Atualizações

### Atualizar para Nova Versão

```bash
# 1. Parar container atual
docker stop hospital-maintenance

# 2. Fazer backup (se necessário)
docker exec hospital-maintenance mysqldump -h DB_HOST -u DB_USER -p DB_NAME > backup.sql

# 3. Remover container antigo
docker rm hospital-maintenance

# 4. Pull nova versão
docker pull SEU_USERNAME/hospital-maintenance-system:latest

# 5. Executar nova versão
docker run -d \
  --name hospital-maintenance \
  --restart unless-stopped \
  -p 4150:4150 \
  --env-file .env \
  -v /opt/hospital-maintenance/uploads:/app/public/uploads \
  SEU_USERNAME/hospital-maintenance-system:latest
```

## 📞 Suporte

Para problemas ou dúvidas:
1. Verificar logs do container
2. Consultar este documento
3. Verificar issues no repositório
4. Contatar a equipe de desenvolvimento

---

**Nota**: Substitua `SEU_USERNAME` pelo seu username real do Docker Hub em todos os comandos.