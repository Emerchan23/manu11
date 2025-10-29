# 🔧 Comandos para Corrigir Upload de Logo no Zima OS

## 📋 Situação Atual
- ✅ Diretório existe: `/media/ZimaOS-HD/gestao-database/Sis Manu/uploud`
- ❌ Upload de logo retorna erro 500
- 🎯 **Problema**: Permissões do diretório

---

## 🔍 **PASSO 1: Diagnóstico Inicial**

### Verificar status dos containers:
```bash
docker ps
```

### Verificar logs do container principal:
```bash
docker logs maintenance-app --tail 20
```

### Verificar permissões do diretório atual:
```bash
ls -la /media/ZimaOS-HD/gestao-database/Sis\ Manu/uploud/
```

---

## 🛠️ **PASSO 2: Correção das Permissões**

### 1. Criar pasta logos se não existir:
```bash
mkdir -p "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud/logos"
```

### 2. Corrigir permissões do diretório principal:
```bash
chmod -R 777 "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud"
```

### 3. Definir proprietário correto (usuário do Docker):
```bash
chown -R 1000:1000 "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud"
```

### 4. Verificar se as permissões foram aplicadas:
```bash
ls -la "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud/"
```

---

## 🔄 **PASSO 3: Reiniciar Containers**

### Reiniciar apenas o container principal:
```bash
docker restart maintenance-app
```

### OU reiniciar todos os containers (se necessário):
```bash
docker-compose restart
```

### Aguardar inicialização (30 segundos):
```bash
sleep 30
```

---

## ✅ **PASSO 4: Verificação Final**

### 1. Verificar se containers estão rodando:
```bash
docker ps | grep maintenance
```

### 2. Verificar logs após reinicialização:
```bash
docker logs maintenance-app --tail 10
```

### 3. Testar acesso ao diretório dentro do container:
```bash
docker exec maintenance-app ls -la /app/public/uploads/
```

### 4. Verificar se a pasta logos foi criada:
```bash
docker exec maintenance-app ls -la /app/public/uploads/logos/
```

---

## 🚨 **Comandos de Emergência**

### Se ainda não funcionar, criar manualmente dentro do container:
```bash
docker exec maintenance-app mkdir -p /app/public/uploads/logos
docker exec maintenance-app chmod 777 /app/public/uploads/logos
```

### Verificar variáveis de ambiente do container:
```bash
docker exec maintenance-app env | grep -i upload
```

### Reinicialização completa do sistema:
```bash
docker-compose down
docker-compose up -d
```

---

## 📝 **Sequência Rápida (Copie e Cole)**

```bash
# Diagnóstico rápido
docker ps
ls -la "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud/"

# Correção
mkdir -p "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud/logos"
chmod -R 777 "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud"
chown -R 1000:1000 "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud"

# Reiniciar
docker restart maintenance-app
sleep 30

# Verificar
docker logs maintenance-app --tail 5
docker exec maintenance-app ls -la /app/public/uploads/
```

---

## 🎯 **Após Executar os Comandos**

1. Acesse o sistema: `http://[IP-DO-ZIMA]:4150`
2. Vá em **Configurações** → **Configurações Gerais**
3. Tente fazer upload de um logo
4. Se funcionar: ✅ **Problema resolvido!**
5. Se não funcionar: Execute os **Comandos de Emergência**

---

## 📞 **Suporte**

Se ainda houver problemas, execute este comando e me envie o resultado:
```bash
docker logs maintenance-app --tail 50 | grep -i error
```

## 📋 Situação Atual
- ✅ Diretório existe: `/media/ZimaOS-HD/gestao-database/Sis Manu/uploud`
- ❌ Upload de logo retorna erro 500
- 🎯 **Problema**: Permissões do diretório

---

## 🔍 **PASSO 1: Diagnóstico Inicial**

### Verificar status dos containers:
```bash
docker ps
```

### Verificar logs do container principal:
```bash
docker logs maintenance-app --tail 20
```

### Verificar permissões do diretório atual:
```bash
ls -la /media/ZimaOS-HD/gestao-database/Sis\ Manu/uploud/
```

---

## 🛠️ **PASSO 2: Correção das Permissões**

### 1. Criar pasta logos se não existir:
```bash
mkdir -p "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud/logos"
```

### 2. Corrigir permissões do diretório principal:
```bash
chmod -R 777 "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud"
```

### 3. Definir proprietário correto (usuário do Docker):
```bash
chown -R 1000:1000 "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud"
```

### 4. Verificar se as permissões foram aplicadas:
```bash
ls -la "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud/"
```

---

## 🔄 **PASSO 3: Reiniciar Containers**

### Reiniciar apenas o container principal:
```bash
docker restart maintenance-app
```

### OU reiniciar todos os containers (se necessário):
```bash
docker-compose restart
```

### Aguardar inicialização (30 segundos):
```bash
sleep 30
```

---

## ✅ **PASSO 4: Verificação Final**

### 1. Verificar se containers estão rodando:
```bash
docker ps | grep maintenance
```

### 2. Verificar logs após reinicialização:
```bash
docker logs maintenance-app --tail 10
```

### 3. Testar acesso ao diretório dentro do container:
```bash
docker exec maintenance-app ls -la /app/public/uploads/
```

### 4. Verificar se a pasta logos foi criada:
```bash
docker exec maintenance-app ls -la /app/public/uploads/logos/
```

---

## 🚨 **Comandos de Emergência**

### Se ainda não funcionar, criar manualmente dentro do container:
```bash
docker exec maintenance-app mkdir -p /app/public/uploads/logos
docker exec maintenance-app chmod 777 /app/public/uploads/logos
```

### Verificar variáveis de ambiente do container:
```bash
docker exec maintenance-app env | grep -i upload
```

### Reinicialização completa do sistema:
```bash
docker-compose down
docker-compose up -d
```

---

## 📝 **Sequência Rápida (Copie e Cole)**

```bash
# Diagnóstico rápido
docker ps
ls -la "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud/"

# Correção
mkdir -p "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud/logos"
chmod -R 777 "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud"
chown -R 1000:1000 "/media/ZimaOS-HD/gestao-database/Sis Manu/uploud"

# Reiniciar
docker restart maintenance-app
sleep 30

# Verificar
docker logs maintenance-app --tail 5
docker exec maintenance-app ls -la /app/public/uploads/
```

---

## 🎯 **Após Executar os Comandos**

1. Acesse o sistema: `http://[IP-DO-ZIMA]:4150`
2. Vá em **Configurações** → **Configurações Gerais**
3. Tente fazer upload de um logo
4. Se funcionar: ✅ **Problema resolvido!**
5. Se não funcionar: Execute os **Comandos de Emergência**

---

## 📞 **Suporte**

Se ainda houver problemas, execute este comando e me envie o resultado:
```bash
docker logs maintenance-app --tail 50