# Sistema de Manutenção Hospitalar - Imagem Docker

## Informações da Imagem

- **Repositório:** `emerchan2025/manu`
- **Tags disponíveis:**
  - `latest` - Versão mais recente
  - `v0.1.0` - Versão específica 0.1.0
- **Tamanho:** 2.06GB
- **Digest:** `sha256:d14332904a9bd5de76b015a65227f3393605be9d716746676e641535a72755a8`

## Como usar a imagem

### 1. Baixar a imagem

```bash
docker pull emerchan2025/manu:latest
```

ou para uma versão específica:

```bash
docker pull emerchan2025/manu:v0.1.0
```

### 2. Executar o container

#### Opção 1: Execução simples (sem banco de dados)
```bash
docker run -p 4150:4150 emerchan2025/manu:latest
```

#### Opção 2: Com variáveis de ambiente personalizadas
```bash
docker run -p 4150:4150 \
  -e NODE_ENV=production \
  -e PORT=4150 \
  -e DB_HOST=seu_host_mariadb \
  -e DB_USER=seu_usuario \
  -e DB_PASSWORD=sua_senha \
  -e DB_NAME=sua_base_dados \
  emerchan2025/manu:latest
```

#### Opção 3: Usando docker-compose (recomendado)

Crie um arquivo `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    image: emerchan2025/manu:latest
    ports:
      - "4150:4150"
    environment:
      - NODE_ENV=production
      - PORT=4150
      - DB_HOST=mariadb
      - DB_USER=root
      - DB_PASSWORD=rootpassword
      - DB_NAME=maintenance_db
    depends_on:
      - mariadb
    networks:
      - app-network

  mariadb:
    image: mariadb:10.6
    environment:
      - MYSQL_ROOT_PASSWORD=rootpassword
      - MYSQL_DATABASE=maintenance_db
    volumes:
      - mariadb_data:/var/lib/mysql
    networks:
      - app-network

volumes:
  mariadb_data:

networks:
  app-network:
    driver: bridge
```

Execute com:
```bash
docker-compose up -d
```

### 3. Acessar o sistema

Após iniciar o container, acesse:
- **URL:** `http://localhost:4150`
- **Ambiente:** Produção
- **Recursos disponíveis:**
  - Frontend da aplicação
  - API REST
  - WebSocket para notificações em tempo real
  - Sistema de notificações push

## Variáveis de Ambiente

| Variável | Descrição | Valor Padrão |
|----------|-----------|--------------|
| `NODE_ENV` | Ambiente de execução | `production` |
| `PORT` | Porta do servidor | `4150` |
| `DB_HOST` | Host do banco MariaDB | `mariadb` |
| `DB_USER` | Usuário do banco | `root` |
| `DB_PASSWORD` | Senha do banco | - |
| `DB_NAME` | Nome da base de dados | `maintenance_db` |

## Características da Imagem

- **Base:** Node.js com Alpine Linux
- **Aplicação:** Next.js em modo produção
- **Servidor:** Express.js customizado
- **Banco de dados:** MariaDB (externo)
- **Recursos:**
  - Sistema de manutenção hospitalar completo
  - Interface web responsiva
  - API REST
  - Notificações em tempo real
  - Sistema de autenticação
  - Gestão de equipamentos e ordens de serviço

## Troubleshooting

### Container não inicia
- Verifique se a porta 4150 não está em uso
- Confirme as variáveis de ambiente do banco de dados

### Erro de conexão com banco
- Verifique se o MariaDB está rodando
- Confirme as credenciais de acesso
- Teste a conectividade de rede entre containers

### Performance
- A imagem tem 2.06GB, certifique-se de ter espaço suficiente
- Para melhor performance, use SSD e pelo menos 4GB de RAM

## Suporte

Para suporte técnico ou reportar problemas, entre em contato com a equipe de desenvolvimento.

---
**Versão:** v0.1.0  
**Data de criação:** $(Get-Date -Format "dd/MM/yyyy HH:mm")  
**Ambiente:** Produção