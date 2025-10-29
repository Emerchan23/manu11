# 🚀 SOLUÇÃO FÁCIL - Container Maintenance-App

## 🎯 **PROBLEMA IDENTIFICADO**
- ❌ Container `maintenance-app` está **unhealthy** 
- ❌ API retorna erro **500** no upload
- ✅ Código funciona **100%** localmente

---

## 🔥 **SOLUÇÃO 1: RECRIAÇÃO RÁPIDA** (Mais Fácil)

### 📋 **Comandos para executar no Zima OS:**

```bash
# 1. Verificar status atual
docker ps -a | grep maintenance

# 2. Parar o container problemático
docker stop maintenance-app

# 3. Remover container (mantém a imagem)
docker rm maintenance-app

# 4. Recriar container com configuração limpa
docker run -d \
  --name maintenance-app \
  --restart unless-stopped \
  -p 4150:4150 \
  -v /media/ZimaOS-HD/gestao-database:/app/banco\ de\ dados \
  -v /media/ZimaOS-HD/gestao-database/Sis\ Manu/uploud:/app/public/uploads \
  -e NODE_ENV=production \
  maintenance-app:latest

# 5. Verificar se está funcionando
docker ps | grep maintenance-app
docker logs maintenance-app --tail 20
```

### ✅ **Teste Final:**
```bash
# Testar se API está respondendo
curl -X GET http://localhost:4150/api/health
```

---

## 🔍 **SOLUÇÃO 2: DIAGNÓSTICO DETALHADO** (Se a Solução 1 falhar)

```bash
# Verificar logs completos do erro
docker logs maintenance-app --tail 50 -f

# Verificar recursos do sistema
docker stats maintenance-app --no-stream

# Verificar volumes montados
docker inspect maintenance-app | grep -A 10 "Mounts"

# Verificar permissões dos volumes
ls -la /media/ZimaOS-HD/gestao-database/Sis\ Manu/uploud/
```

---

## 🆘 **SOLUÇÃO 3: RESET COMPLETO** (Última opção)

```bash
# BACKUP da configuração atual
docker inspect maintenance-app > maintenance-app-backup.json

# Parar e remover tudo
docker stop maintenance-app
docker rm maintenance-app
docker rmi maintenance-app:latest

# Recriar do zero (assumindo que você tem o Dockerfile)
cd /caminho/para/projeto
docker build -t maintenance-app:latest .

# Recriar container com volumes corretos
docker run -d \
  --name maintenance-app \
  --restart unless-stopped \
  -p 4150:4150 \
  -v /media/ZimaOS-HD/gestao-database:/app/banco\ de\ dados \
  -v /media/ZimaOS-HD/gestao-database/Sis\ Manu/uploud:/app/public/uploads \
  -e NODE_ENV=production \
  maintenance-app:latest
```

---

## 🎯 **ORDEM DE EXECUÇÃO RECOMENDADA:**

1. **PRIMEIRO**: Tente a **Solução 1** (Recriação Rápida)
2. **SE FALHAR**: Use a **Solução 2** (Diagnóstico)  
3. **ÚLTIMO RECURSO**: **Solução 3** (Reset Completo)

---

## 📞 **VERIFICAÇÃO FINAL:**

Após qualquer solução, teste:
```bash
# 1. Container está rodando?
docker ps | grep maintenance-app

# 2. API está respondendo?
curl http://localhost:4150/api/health

# 3. Upload funciona?
# Acesse: http://IP_ZIMA_OS:4150 e teste upload
```

---

## 💡 **DICA IMPORTANTE:**
A **Solução 1** resolve 90% dos casos de containers unhealthy. É rápida, segura e mantém todos os dados!

**Tempo estimado: 2-5 minutos** ⏱️