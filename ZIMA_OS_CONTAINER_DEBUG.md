# 🚨 CONTAINER UNHEALTHY - Diagnóstico Urgente

## 📋 **SITUAÇÃO CRÍTICA IDENTIFICADA**
- ❌ **Container `maintenance-app` continua UNHEALTHY** após 5 minutos
- ✅ **Permissões foram aplicadas** (comandos sudo executados)
- ✅ **MariaDB está healthy**
- ❌ **O problema NÃO é só permissões** - há erro interno no container

---

## 🔍 **COMANDOS DE DIAGNÓSTICO URGENTE**

### 1. **Verificar Logs Detalhados do Container**
```bash
# Logs completos do container
docker logs maintenance-app --tail 50

# Logs com timestamp
docker logs maintenance-app --tail 30 --timestamps

# Filtrar apenas erros
docker logs maintenance-app --tail 50 | grep -i error
```

### 2. **Verificar Health Check do Container**
```bash
# Verificar configuração do health check
docker inspect maintenance-app | grep -A 15 Health

# Verificar status detalhado
docker inspect maintenance-app --format='{{json .State.Health}}' | jq
```

### 3. **Verificar Processos Dentro do Container**
```bash
# Verificar se aplicação está rodando
docker exec maintenance-app ps aux

# Verificar portas abertas
docker exec maintenance-app netstat -tlnp
```

---

## 🏥 **COMANDOS DE CORREÇÃO IMEDIATA**

### Opção A: Reinicialização Forçada
```bash
# Parar container completamente
docker stop maintenance-app

# Aguardar 10 segundos
sleep 10

# Iniciar novamente
docker start maintenance-app

# Aguardar inicialização
sleep 30

# Verificar status
docker ps | grep maintenance-app
```

### Opção B: Recriar Container
```bash
# Parar e remover container
docker stop maintenance-app
docker rm maintenance-app

# Recriar usando docker-compose
docker-compose up -d maintenance-app

# Verificar logs da inicialização
docker logs maintenance-app --follow
```

---

## 🔧 **DIAGNÓSTICO AVANÇADO**

### Verificar Variáveis de Ambiente
```bash
# Verificar todas as variáveis
docker exec maintenance-app env

# Verificar variáveis específicas
docker exec maintenance-app env | grep -E "(DATABASE|PORT|NODE)"
```

### Verificar Conectividade com Banco
```bash
# Testar conexão com MariaDB
docker exec maintenance-app ping mariadb-maintenance -c 3

# Verificar se consegue conectar na porta do banco
docker exec maintenance-app nc -zv mariadb-maintenance 3306
```

### Verificar Arquivos da Aplicação
```bash
# Verificar se arquivos existem
docker exec maintenance-app ls -la /app/

# Verificar package.json
docker exec maintenance-app cat /app/package.json | head -20

# Verificar se node_modules existe
docker exec maintenance-app ls -la /app/node_modules/ | head -10
```

---

## 🆘 **COMANDOS DE EMERGÊNCIA**

### Se nada funcionar, execute esta sequência:
```bash
# 1. Parar todos os containers relacionados
docker stop maintenance-app phpmyadmin-maintenance

# 2. Limpar containers
docker rm maintenance-app phpmyadmin-maintenance

# 3. Limpar volumes órfãos
docker volume prune -f

# 4. Recriar tudo
docker-compose up -d

# 5. Aguardar e verificar
sleep 60
docker ps
```

---

## 📋 **SEQUÊNCIA DE DIAGNÓSTICO COMPLETA**

Execute estes comandos na ordem e me envie os resultados:

```bash
# 1. LOGS DETALHADOS (MAIS IMPORTANTE)
echo "=== LOGS DO CONTAINER ==="
docker logs maintenance-app --tail 30 --timestamps

# 2. HEALTH CHECK
echo "=== HEALTH CHECK ==="
docker inspect maintenance-app | grep -A 10 Health

# 3. PROCESSOS
echo "=== PROCESSOS ==="
docker exec maintenance-app ps aux

# 4. VARIÁVEIS DE AMBIENTE
echo "=== VARIÁVEIS ==="
docker exec maintenance-app env | grep -E "(DATABASE|PORT|NODE)"

# 5. CONECTIVIDADE
echo "=== CONECTIVIDADE ==="
docker exec maintenance-app ping mariadb-maintenance -c 2
```

---

## 🎯 **PRÓXIMOS PASSOS**

1. **EXECUTE** os comandos de diagnóstico acima
2. **ENVIE** os resultados dos logs
3. **IDENTIFIQUE** o erro específico
4. **APLIQUE** a correção adequada
5. **TESTE** o upload após correção

---

## ⚠️ **ATENÇÃO**

O container estar **UNHEALTHY** significa que:
- A aplicação pode não estar iniciando corretamente
- Pode haver erro de conexão com banco de dados
- Pode haver erro de configuração
- **O upload NÃO funcionará** enquanto o container estiver unhealthy

**É CRÍTICO resolver isso primeiro antes de testar o upload!**