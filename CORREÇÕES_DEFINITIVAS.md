# 🔧 CORREÇÕES DEFINITIVAS - Sistema de Manutenção

Este documento contém todas as correções críticas que devem ser aplicadas após a instalação do sistema para garantir o funcionamento correto.

## 📋 ÍNDICE
1. [Problema Principal](#problema-principal)
2. [Correção da API de Ordens de Serviço](#correção-da-api-de-ordens-de-serviço)
3. [Outras Correções Importantes](#outras-correções-importantes)
4. [Como Aplicar as Correções](#como-aplicar-as-correções)
5. [Verificação das Correções](#verificação-das-correções)
6. [Script Automatizado](#script-automatizado)

---

## 🚨 PROBLEMA PRINCIPAL

### Edição de Ordens de Serviço Não Funciona
**Sintoma:** Ao editar uma ordem de serviço, apenas o campo "observação" é salvo, todos os outros campos (equipamento, empresa, prioridade, status, custo, datas, etc.) não são persistidos no banco de dados.

**Causa Raiz:** A API PUT em `app/api/service-orders/[id]/route.ts` estava processando apenas os campos `status` e `observations`, ignorando todos os outros campos enviados pelo frontend.

---

## 🔧 CORREÇÃO DA API DE ORDENS DE SERVIÇO

### Arquivo: `app/api/service-orders/[id]/route.ts`

**PROBLEMA:** A função PUT original só processava 2 campos:
```javascript
// ❌ CÓDIGO PROBLEMÁTICO (ANTES)
const { status, observations } = await request.json()
const query = `
  UPDATE service_orders 
  SET status = ?, observations = ?, updated_at = NOW()
  WHERE id = ?
`
```

**SOLUÇÃO:** Processar todos os campos enviados pelo frontend:

```javascript
// ✅ CÓDIGO CORRETO (DEPOIS)
export async function PUT(request, { params }) {
  try {
    const { id } = params
    const body = await request.json()
    
    // Extrair todos os campos do corpo da requisição
    const {
      equipmentId,
      companyId,
      description,
      priority,
      status,
      cost,
      scheduledDate,
      completionDate,
      observations,
      assignedTo,
      maintenanceTypeId
    } = body

    // Validação de campos obrigatórios
    if (!equipmentId || !description || !priority || !status) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: equipamento, descrição, prioridade e status' },
        { status: 400 }
      )
    }

    // Função para converter data DD/MM/YYYY para YYYY-MM-DD
    const convertDateToISO = (dateStr) => {
      if (!dateStr || dateStr.trim() === '') return null
      
      // Se já está no formato ISO (YYYY-MM-DD), retorna como está
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return dateStr
      }
      
      // Se está no formato DD/MM/YYYY, converte
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
        const [day, month, year] = dateStr.split('/')
        return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
      }
      
      return null
    }

    // Converter datas se fornecidas
    const scheduledDateISO = convertDateToISO(scheduledDate)
    const completionDateISO = convertDateToISO(completionDate)

    // Query de atualização completa
    const updateQuery = `
      UPDATE service_orders 
      SET 
        equipment_id = ?,
        company_id = ?,
        description = ?,
        priority = ?,
        status = ?,
        cost = ?,
        scheduled_date = ?,
        completion_date = ?,
        observations = ?,
        assigned_to = ?,
        maintenance_type_id = ?,
        updated_at = NOW()
      WHERE id = ?
    `

    const updateValues = [
      equipmentId,
      companyId || null,
      description,
      priority,
      status,
      cost || null,
      scheduledDateISO,
      completionDateISO,
      observations || null,
      assignedTo || null,
      maintenanceTypeId || null,
      id
    ]

    await query(updateQuery, updateValues)

    // Buscar a ordem de serviço atualizada com JOINs
    const selectQuery = `
      SELECT 
        so.*,
        e.name as equipment_name,
        e.tag as equipment_tag,
        c.name as company_name,
        u.name as assigned_user_name,
        mt.name as maintenance_type_name
      FROM service_orders so
      LEFT JOIN equipment e ON so.equipment_id = e.id
      LEFT JOIN companies c ON so.company_id = c.id
      LEFT JOIN users u ON so.assigned_to = u.id
      LEFT JOIN maintenance_types mt ON so.maintenance_type_id = mt.id
      WHERE so.id = ?
    `

    const [updatedOrder] = await query(selectQuery, [id])

    if (!updatedOrder) {
      return NextResponse.json(
        { error: 'Ordem de serviço não encontrada após atualização' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: updatedOrder,
      message: 'Ordem de serviço atualizada com sucesso'
    })

  } catch (error) {
    console.error('Erro ao atualizar ordem de serviço:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
```

---

## 🔧 OUTRAS CORREÇÕES IMPORTANTES

### 1. Configuração do Banco de Dados
**Arquivo:** `lib/db.ts`
**Problema:** Senha padrão vazia pode causar problemas de conexão
**Correção:** Definir senha padrão como 'root_password'

```javascript
// ✅ CONFIGURAÇÃO CORRETA
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root_password', // ✅ Senha padrão definida
  database: process.env.DB_NAME || 'hospital_maintenance',
  charset: 'utf8mb4',
  timezone: '+00:00'
}
```

### 2. Remoção do Botão "Ver Dependências"
**Arquivo:** `hooks/useEquipments.ts`
**Problema:** Botão desnecessário na mensagem de erro
**Correção:** Simplificar mensagem de erro

```javascript
// ✅ CÓDIGO CORRETO
if (error.response?.status === 409) {
  toast.error('Não é possível excluir este equipamento pois existem registros vinculados a ele.')
  return
}
```

---

## 🚀 COMO APLICAR AS CORREÇÕES

### Método 1: Script Automatizado (Recomendado)
```bash
# Execute o script de correções
node aplicar-correcoes.js
```

### Método 2: Manual
1. Abra o arquivo `app/api/service-orders/[id]/route.ts`
2. Substitua toda a função `PUT` pelo código correto mostrado acima
3. Salve o arquivo
4. Reinicie o servidor

---

## ✅ VERIFICAÇÃO DAS CORREÇÕES

### 1. Teste da Edição de Ordens de Serviço
1. Acesse o sistema: `http://localhost:4150`
2. Vá para "Ordens de Serviço"
3. Clique em "Editar" em qualquer ordem
4. Modifique campos como:
   - Equipamento
   - Empresa
   - Prioridade
   - Status
   - Custo
   - Datas
   - Descrição
5. Clique em "Salvar"
6. **VERIFICAÇÃO:** Todos os campos devem ser salvos corretamente

### 2. Verificação no Banco de Dados
```sql
-- Execute esta query para verificar se os dados foram salvos
SELECT * FROM service_orders WHERE id = [ID_DA_ORDEM_EDITADA];
```

### 3. Logs do Sistema
Verifique os logs do servidor para confirmar que não há erros:
```bash
# No terminal onde o servidor está rodando
# Deve mostrar: "Ordem de serviço atualizada com sucesso"
```

---

## 📝 NOTAS IMPORTANTES

1. **Backup:** Sempre faça backup do banco de dados antes de aplicar correções
2. **Ambiente:** Teste as correções em ambiente de desenvolvimento primeiro
3. **Dependências:** Certifique-se de que todas as dependências estão instaladas
4. **Permissões:** Verifique se o usuário do banco tem permissões de UPDATE

---

## 🆘 SUPORTE

Se encontrar problemas após aplicar as correções:

1. Verifique os logs do servidor
2. Confirme se o banco de dados está acessível
3. Teste a API diretamente usando ferramentas como Postman
4. Verifique se todas as tabelas necessárias existem no banco

---

**Data da Última Atualização:** $(date)
**Versão das Correções:** 1.0
**Status:** ✅ Testado e Funcionando