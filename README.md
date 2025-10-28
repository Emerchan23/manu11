# 🏥 Sistema de Manutenção Hospitalar

Sistema completo de gerenciamento de manutenção de equipamentos hospitalares com interface web moderna e notificações em tempo real.

## ⚠️ CORREÇÕES OBRIGATÓRIAS - LEIA PRIMEIRO!

**ATENÇÃO:** Este sistema possui correções críticas que devem ser aplicadas após cada instalação.

### 🔧 Aplicação Automática das Correções (OBRIGATÓRIO)
```bash
node aplicar-correcoes.js
```

### 📋 Problemas Resolvidos pelas Correções
- ✅ **Edição completa de ordens de serviço** (todos os campos são salvos)
- ✅ **Configuração correta do banco de dados** (senha padrão definida)
- ✅ **Remoção de botões desnecessários** (interface limpa)
- ✅ **Validação de dados e conversão de datas** (formato brasileiro)

### 📖 Documentação Completa das Correções
Para detalhes técnicos completos: **[CORREÇÕES_DEFINITIVAS.md](./CORREÇÕES_DEFINITIVAS.md)**

## 🚀 Instalação Rápida

### Pré-requisitos
- Node.js 18+ 
- MariaDB/MySQL
- npm ou yarn

### 1. Clone o repositório
```bash
git clone [URL_DO_REPOSITORIO]
cd manu7-main
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure o banco de dados
```bash
# Crie um banco de dados MySQL/MariaDB
# Configure as variáveis de ambiente no arquivo .env
```

### 4. **⚠️ IMPORTANTE: Aplique as correções definitivas**
```bash
# Execute o script de correções OBRIGATÓRIO
node aplicar-correcoes.js
```

### 5. Inicie o servidor
```bash
npm run dev
```

## 🔧 CORREÇÕES OBRIGATÓRIAS

**ATENÇÃO:** Este sistema possui correções críticas que devem ser aplicadas após cada instalação.

### Aplicação Automática (Recomendado)
```bash
node aplicar-correcoes.js
```

### Problemas Resolvidos
- ✅ Edição completa de ordens de serviço (todos os campos)
- ✅ Configuração correta do banco de dados
- ✅ Remoção de botões desnecessários
- ✅ Validação de dados e conversão de datas

### Documentação Completa
Para detalhes técnicos completos, consulte: **[CORREÇÕES_DEFINITIVAS.md](./CORREÇÕES_DEFINITIVAS.md)**

## 📋 Funcionalidades

### 🏢 Gestão de Empresas e Setores
- Cadastro de empresas
- Organização por setores
- Hierarquia organizacional

### 🔧 Gestão de Equipamentos
- Cadastro completo de equipamentos
- Categorização e tags
- Histórico de manutenções
- Status em tempo real

### 📝 Ordens de Serviço
- Criação e edição completa
- Agendamento de manutenções
- Controle de prioridades
- Acompanhamento de status
- Custos e relatórios

### 👥 Gestão de Usuários
- Sistema de autenticação
- Perfis e permissões
- Preferências personalizadas

### 🔔 Notificações
- Notificações em tempo real
- WebSocket para atualizações instantâneas
- Push notifications
- Agendamento automático

### 📊 Dashboard e Relatórios
- Estatísticas em tempo real
- Gráficos interativos
- Relatórios personalizados
- Exportação de dados

## 🛠️ Tecnologias

### Frontend
- **Next.js 14** - Framework React
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização
- **Shadcn/ui** - Componentes UI
- **React Hook Form** - Formulários
- **Zustand** - Gerenciamento de estado

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **MariaDB/MySQL** - Banco de dados
- **WebSocket** - Comunicação em tempo real
- **JWT** - Autenticação

### DevOps
- **Docker** - Containerização
- **PM2** - Gerenciamento de processos
- **Nginx** - Proxy reverso

## 📁 Estrutura do Projeto

```
manu7-main/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   ├── components/        # Componentes React
│   └── pages/            # Páginas da aplicação
├── lib/                   # Utilitários e configurações
├── hooks/                 # Custom React Hooks
├── api/                   # Express.js API (legacy)
├── public/               # Arquivos estáticos
├── aplicar-correcoes.js  # 🔧 Script de correções
├── CORREÇÕES_DEFINITIVAS.md # 📋 Documentação das correções
└── server.js             # Servidor principal
```

## 🔐 Configuração de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
# Banco de Dados
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=root_password
DB_NAME=hospital_maintenance

# Servidor
PORT=4150
NODE_ENV=development

# JWT
JWT_SECRET=seu_jwt_secret_aqui

# VAPID (Push Notifications)
VAPID_PUBLIC_KEY=sua_chave_publica
VAPID_PRIVATE_KEY=sua_chave_privada
```

## 🚀 Deploy

### Desenvolvimento
```bash
npm run dev
```

### Produção
```bash
npm run build
npm start
```

### Docker
```bash
docker build -t sistema-manutencao .
docker run -p 4150:4150 sistema-manutencao
```

## 🧪 Testes

```bash
# Testes unitários
npm test

# Testes de integração
npm run test:integration

# Coverage
npm run test:coverage
```

## 📚 Documentação da API

A API está documentada e disponível em:
- **Desenvolvimento:** http://localhost:4150/api
- **Swagger/OpenAPI:** http://localhost:4150/api/docs

### Principais Endpoints

```
GET    /api/equipment          # Listar equipamentos
POST   /api/equipment          # Criar equipamento
PUT    /api/equipment/:id      # Atualizar equipamento
DELETE /api/equipment/:id      # Deletar equipamento

GET    /api/service-orders     # Listar ordens de serviço
POST   /api/service-orders     # Criar ordem de serviço
PUT    /api/service-orders/:id # Atualizar ordem de serviço ✅ CORRIGIDO
DELETE /api/service-orders/:id # Deletar ordem de serviço

GET    /api/companies          # Listar empresas
POST   /api/companies          # Criar empresa
PUT    /api/companies/:id      # Atualizar empresa
DELETE /api/companies/:id      # Deletar empresa
```

## 🐛 Solução de Problemas

### Problema: Edição de ordens de serviço não funciona
**Solução:** Execute `node aplicar-correcoes.js`

### Problema: Erro de conexão com banco
**Solução:** Verifique as configurações no `.env` e execute as correções

### Problema: Notificações não funcionam
**Solução:** Verifique as chaves VAPID no `.env`

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para detalhes.

## 📞 Suporte

Para suporte técnico:
- 📧 Email: suporte@sistema-manutencao.com
- 📱 WhatsApp: (11) 99999-9999
- 🌐 Site: https://sistema-manutencao.com

---

**⚠️ LEMBRE-SE:** Sempre execute `node aplicar-correcoes.js` após cada instalação!