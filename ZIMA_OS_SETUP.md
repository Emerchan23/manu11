# 🚀 Sistema de Manutenção Hospitalar - Configuração Otimizada para Zima OS

## 📋 Visão Geral

Este documento descreve as otimizações específicas implementadas no `docker-compose.yml` para garantir máxima performance e compatibilidade com o Zima OS.

## 🔧 Otimizações Implementadas

### 1. **Volumes Otimizados**
- **tmpfs volumes**: Cache temporário em memória para melhor performance
- **Labels específicos**: Configurações de backup, sync e retenção para Zima OS
- **Bind mounts otimizados**: Caminhos absolutos com flags read-only onde apropriado

### 2. **Networking Avançado**
- **Subnet dedicada**: `172.25.0.0/16` para isolamento de rede
- **MTU otimizado**: 1500 bytes para melhor throughput
- **Bridge customizada**: `zima_maintenance_br0` com configurações específicas
- **Labels de monitoramento**: Integração com sistema de monitoramento do Zima OS

### 3. **Recursos de Hardware**
- **MariaDB**: 768MB RAM, 0.8 CPU (otimizado para NAS)
- **phpMyAdmin**: 384MB RAM, 0.4 CPU (interface web leve)
- **Aplicação**: 1.5GB RAM, 1.2 CPU (aplicação principal)

### 4. **Configurações de Performance**

#### MariaDB:
- Buffer pool aumentado para 384MB
- Query cache habilitado (64MB)
- Flush otimizado para SSDs
- Conexões máximas: 150

#### Aplicação Next.js:
- Node.js com 1.5GB heap
- Cache filesystem habilitado
- Telemetria desabilitada
- Thread pool otimizado (8 threads)

### 5. **Segurança**
- `no-new-privileges` habilitado
- Usuários não-root onde possível
- Volumes read-only para configurações

## 🚀 Como Usar no Zima OS

### 1. **Preparação**
```bash
# Criar diretórios necessários
mkdir -p ./data/{mariadb,uploads,logs}
chmod 755 ./data/*

# Verificar se as portas estão livres
netstat -tulpn | grep -E ':(3307|4150|8080)'
```

### 2. **Inicialização**
```bash
# Subir os serviços
docker-compose up -d

# Verificar status
docker-compose ps

# Monitorar logs
docker-compose logs -f
```

### 3. **Verificação de Saúde**
```bash
# Verificar healthchecks
docker-compose ps --format "table {{.Name}}\t{{.Status}}"

# Testar conectividade
curl -f http://localhost:4150/api/health
curl -f http://localhost:8080/
```

## 📊 Monitoramento

### Recursos Utilizados
- **CPU Total**: ~2.4 cores máximo
- **RAM Total**: ~2.7GB máximo
- **Armazenamento**: Volumes persistentes em `./data/`

### Portas Utilizadas
- **3307**: MariaDB (evita conflito com MySQL padrão)
- **4150**: Aplicação principal
- **8080**: phpMyAdmin

### Logs
- Rotação automática habilitada
- Compressão de logs ativa
- Retenção configurável via labels

## 🔍 Troubleshooting

### Problemas Comuns

1. **Erro de permissão nos volumes**
   ```bash
   sudo chown -R 999:999 ./data/mariadb
   sudo chown -R www-data:www-data ./data/uploads
   ```

2. **Conflito de portas**
   ```bash
   # Verificar portas em uso
   ss -tulpn | grep -E ':(3307|4150|8080)'
   
   # Alterar portas no docker-compose.yml se necessário
   ```

3. **Performance lenta**
   ```bash
   # Verificar recursos disponíveis
   docker stats
   
   # Ajustar limites de recursos se necessário
   ```

### Comandos Úteis

```bash
# Reiniciar apenas um serviço
docker-compose restart mariadb

# Ver logs específicos
docker-compose logs -f maintenance-app

# Backup do banco
docker-compose exec mariadb mysqldump -u root -p hospital_maintenance > backup.sql

# Limpeza completa
docker-compose down -v
docker system prune -f
```

## 🎯 Benefícios da Configuração Zima OS

1. **Performance Otimizada**: tmpfs para cache, recursos ajustados
2. **Monitoramento Integrado**: Labels para integração com Zima OS
3. **Backup Automático**: Configurações de backup nos volumes
4. **Segurança Aprimorada**: Políticas de segurança específicas
5. **Escalabilidade**: Recursos configuráveis conforme hardware disponível

## 📝 Notas Importantes

- Esta configuração foi otimizada para hardware típico de NAS Zima OS
- Os recursos podem ser ajustados conforme a capacidade do seu hardware
- Recomenda-se monitorar o uso de recursos após a implantação
- Backups automáticos dependem da configuração do Zima OS

---

**Versão**: 1.0.0 - Otimizada para Zima OS  
**Data**: 2024  
**Compatibilidade**: Zima OS 1.0+