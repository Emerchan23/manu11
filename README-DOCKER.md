# 🐳 Sistema de Manutenção Hospitalar - Docker

Este documento explica como executar o Sistema de Manutenção Hospitalar usando Docker com dois containers separados.

## 📋 Pré-requisitos

- Docker Desktop instalado
- Docker Compose instalado
- Pelo menos 4GB de RAM disponível
- Portas 3306, 4150 e 8080 livres

## 🏗️ Arquitetura Docker

O sistema é composto por **2 containers**:

### Container 1: XAMPP com MariaDB
- **Imagem**: `tomsik68/xampp:8`
- **Portas**: 
  - `3306` - MariaDB
  - `8080` - Apache/phpMyAdmin
- **Volumes**: Dados persistentes do banco

### Container 2: Sistema de Manutenção
- **Base**: Node.js 18 Alpine
- **Porta**: `4150`
- **Aplicação**: Next.js com todas as funcionalidades

## 🚀 Como Executar

### Opção 1: Script Automático (Windows)
```bash
# Execute o script de inicialização
docker-start.bat
```

### Opção 2: Script Automático (Linux/Mac)
```bash
# Dar permissão de execução
chmod +x docker-start.sh

# Executar
./docker-start.sh
```

### Opção 3: Comandos Manuais
```bash
# Construir e iniciar os containers
docker-compose up --build -d

# Verificar status
docker-compose ps

# Ver logs
docker-compose logs -f
```

## 🌐 Acessos

Após inicialização bem-sucedida:

- **Sistema de Manutenção**: http://localhost:4150
- **phpMyAdmin**: http://localhost:8080/phpmyadmin
- **MariaDB**: localhost:3306

### Credenciais do Banco
- **Host**: xampp-mariadb (interno) / localhost (externo)
- **Usuário**: root
- **Senha**: root_password
- **Database**: hospital_maintenance

## 🛠️ Comandos Úteis

```bash
# Parar todos os containers
docker-compose down

# Parar e remover volumes (CUIDADO: apaga dados!)
docker-compose down -v

# Reconstruir apenas a aplicação
docker-compose up --build maintenance-app

# Ver logs de um container específico
docker-compose logs -f maintenance-app
docker-compose logs -f xampp-mariadb

# Acessar shell do container da aplicação
docker-compose exec maintenance-app sh

# Acessar shell do container do banco
docker-compose exec xampp-mariadb bash
```

## 🔧 Configuração

### Variáveis de Ambiente
As configurações estão no arquivo `.env.docker`:

```env
DB_HOST=xampp-mariadb
DB_USER=root
DB_PASSWORD=root_password
DB_NAME=hospital_maintenance
DB_PORT=3306
PORT=4150
```

### Volumes Persistentes
- **mariadb_data**: Dados do banco MariaDB
- **./public/uploads**: Arquivos enviados pelo sistema

## 🐛 Solução de Problemas

### Container não inicia
```bash
# Verificar logs
docker-compose logs

# Verificar se as portas estão livres
netstat -an | findstr "3306\|4150\|8080"
```

### Erro de conexão com banco
```bash
# Verificar se o container do banco está saudável
docker-compose ps

# Aguardar o healthcheck do MariaDB
docker-compose logs xampp-mariadb
```

### Reconstruir do zero
```bash
# Parar tudo e limpar
docker-compose down -v
docker system prune -f

# Reconstruir
docker-compose up --build
```

## 📊 Monitoramento

### Status dos Containers
```bash
docker-compose ps
```

### Uso de Recursos
```bash
docker stats
```

### Logs em Tempo Real
```bash
docker-compose logs -f
```

## 🔒 Segurança

⚠️ **IMPORTANTE**: 
- Altere as senhas padrão em produção
- Configure firewall adequadamente
- Use HTTPS em produção
- Mantenha os containers atualizados

## 📝 Notas

- O sistema aguarda o MariaDB estar saudável antes de iniciar
- Os dados do banco são persistentes entre reinicializações
- Uploads de arquivos são mantidos no volume local
- O sistema roda na porta 4150 conforme solicitado