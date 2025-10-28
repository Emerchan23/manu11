#!/usr/bin/env node

/**
 * 🔧 SCRIPT DE CORREÇÕES DEFINITIVAS
 * 
 * Este script aplica automaticamente todas as correções críticas
 * necessárias para o funcionamento correto do sistema de manutenção.
 * 
 * Uso: node aplicar-correcoes.js
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Cores para output no terminal
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
}

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`)
}

function logHeader(message) {
  log(`\n${'='.repeat(60)}`, 'cyan')
  log(`🔧 ${message}`, 'bright')
  log(`${'='.repeat(60)}`, 'cyan')
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green')
}

function logError(message) {
  log(`❌ ${message}`, 'red')
}

function logWarning(message) {
  log(`⚠️  ${message}`, 'yellow')
}

function logInfo(message) {
  log(`ℹ️  ${message}`, 'blue')
}

// Função para fazer backup de um arquivo
function backupFile(filePath) {
  try {
    const backupPath = `${filePath}.backup.${Date.now()}`
    fs.copyFileSync(filePath, backupPath)
    logInfo(`Backup criado: ${path.basename(backupPath)}`)
    return backupPath
  } catch (error) {
    logWarning(`Não foi possível criar backup de ${filePath}: ${error.message}`)
    return null
  }
}

// Função para verificar se um arquivo existe
function fileExists(filePath) {
  return fs.existsSync(filePath)
}

// Correção 1: API de Ordens de Serviço
function corrigirAPIOrdemServico() {
  logHeader('CORREÇÃO 1: API de Ordens de Serviço')
  
  const filePath = path.join(__dirname, 'app', 'api', 'service-orders', '[id]', 'route.ts')
  
  if (!fileExists(filePath)) {
    logError(`Arquivo não encontrado: ${filePath}`)
    return false
  }
  
  // Fazer backup
  backupFile(filePath)
  
  const codigoCorreto = `import { NextRequest, NextResponse } from 'next/server'
import { query } from '../../../../lib/db'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    const selectQuery = \`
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
    \`

    const [serviceOrder] = await query(selectQuery, [id])

    if (!serviceOrder) {
      return NextResponse.json(
        { error: 'Ordem de serviço não encontrada' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: serviceOrder
    })

  } catch (error) {
    console.error('Erro ao buscar ordem de serviço:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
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
    const convertDateToISO = (dateStr: string | null | undefined): string | null => {
      if (!dateStr || dateStr.trim() === '') return null
      
      // Se já está no formato ISO (YYYY-MM-DD), retorna como está
      if (/^\\d{4}-\\d{2}-\\d{2}$/.test(dateStr)) {
        return dateStr
      }
      
      // Se está no formato DD/MM/YYYY, converte
      if (/^\\d{2}\\/\\d{2}\\/\\d{4}$/.test(dateStr)) {
        const [day, month, year] = dateStr.split('/')
        return \`\${year}-\${month.padStart(2, '0')}-\${day.padStart(2, '0')}\`
      }
      
      return null
    }

    // Converter datas se fornecidas
    const scheduledDateISO = convertDateToISO(scheduledDate)
    const completionDateISO = convertDateToISO(completionDate)

    // Query de atualização completa
    const updateQuery = \`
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
    \`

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
    const selectQuery = \`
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
    \`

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

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    // Verificar se a ordem de serviço existe
    const [existingOrder] = await query('SELECT id FROM service_orders WHERE id = ?', [id])
    
    if (!existingOrder) {
      return NextResponse.json(
        { error: 'Ordem de serviço não encontrada' },
        { status: 404 }
      )
    }

    // Deletar a ordem de serviço
    await query('DELETE FROM service_orders WHERE id = ?', [id])

    return NextResponse.json({
      success: true,
      message: 'Ordem de serviço deletada com sucesso'
    })

  } catch (error) {
    console.error('Erro ao deletar ordem de serviço:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
`
  
  try {
    fs.writeFileSync(filePath, codigoCorreto, 'utf8')
    logSuccess('API de Ordens de Serviço corrigida com sucesso!')
    return true
  } catch (error) {
    logError(`Erro ao escrever arquivo: ${error.message}`)
    return false
  }
}

// Correção 2: Configuração do Banco de Dados
function corrigirConfigBanco() {
  logHeader('CORREÇÃO 2: Configuração do Banco de Dados')
  
  const filePath = path.join(__dirname, 'lib', 'db.ts')
  
  if (!fileExists(filePath)) {
    logError(`Arquivo não encontrado: ${filePath}`)
    return false
  }
  
  // Fazer backup
  backupFile(filePath)
  
  try {
    let content = fs.readFileSync(filePath, 'utf8')
    
    // Substituir a configuração da senha
    const oldConfig = /password:\s*process\.env\.DB_PASSWORD\s*\|\|\s*['"']['"']/g
    const newConfig = "password: process.env.DB_PASSWORD || 'root_password'"
    
    if (content.match(oldConfig)) {
      content = content.replace(oldConfig, newConfig)
      fs.writeFileSync(filePath, content, 'utf8')
      logSuccess('Configuração do banco de dados corrigida!')
      return true
    } else {
      logWarning('Configuração do banco já parece estar correta')
      return true
    }
  } catch (error) {
    logError(`Erro ao corrigir configuração do banco: ${error.message}`)
    return false
  }
}

// Correção 3: Hook de Equipamentos
function corrigirHookEquipamentos() {
  logHeader('CORREÇÃO 3: Hook de Equipamentos')
  
  const filePath = path.join(__dirname, 'hooks', 'useEquipments.ts')
  
  if (!fileExists(filePath)) {
    logError(`Arquivo não encontrado: ${filePath}`)
    return false
  }
  
  // Fazer backup
  backupFile(filePath)
  
  try {
    let content = fs.readFileSync(filePath, 'utf8')
    
    // Procurar e substituir o código problemático
    const oldCode = /if\s*\(\s*error\.response\?\.status\s*===\s*409\s*\)\s*{[\s\S]*?action:\s*{[\s\S]*?}\s*}\s*\)\s*return\s*}/g
    const newCode = `if (error.response?.status === 409) {
        toast.error('Não é possível excluir este equipamento pois existem registros vinculados a ele.')
        return
      }`
    
    if (content.match(oldCode)) {
      content = content.replace(oldCode, newCode)
      fs.writeFileSync(filePath, content, 'utf8')
      logSuccess('Hook de equipamentos corrigido!')
      return true
    } else {
      logWarning('Hook de equipamentos já parece estar correto')
      return true
    }
  } catch (error) {
    logError(`Erro ao corrigir hook de equipamentos: ${error.message}`)
    return false
  }
}

// Função principal
async function main() {
  log(`
  ╔══════════════════════════════════════════════════════════════╗
  ║                                                              ║
  ║           🔧 SCRIPT DE CORREÇÕES DEFINITIVAS                 ║
  ║                                                              ║
  ║     Este script aplicará todas as correções necessárias     ║
  ║     para resolver os problemas conhecidos do sistema.       ║
  ║                                                              ║
  ╚══════════════════════════════════════════════════════════════╝
  `, 'cyan')

  logInfo('Iniciando aplicação das correções...')
  
  let sucessos = 0
  let falhas = 0
  
  // Aplicar correções
  const correcoes = [
    { nome: 'API de Ordens de Serviço', funcao: corrigirAPIOrdemServico },
    { nome: 'Configuração do Banco de Dados', funcao: corrigirConfigBanco },
    { nome: 'Hook de Equipamentos', funcao: corrigirHookEquipamentos }
  ]
  
  for (const correcao of correcoes) {
    try {
      const resultado = correcao.funcao()
      if (resultado) {
        sucessos++
      } else {
        falhas++
      }
    } catch (error) {
      logError(`Erro na correção ${correcao.nome}: ${error.message}`)
      falhas++
    }
  }
  
  // Relatório final
  logHeader('RELATÓRIO FINAL')
  
  if (falhas === 0) {
    logSuccess(`🎉 Todas as ${sucessos} correções foram aplicadas com sucesso!`)
    log(`
  ╔══════════════════════════════════════════════════════════════╗
  ║                                                              ║
  ║                    ✅ CORREÇÕES CONCLUÍDAS                   ║
  ║                                                              ║
  ║  Próximos passos:                                            ║
  ║  1. Reinicie o servidor (npm run dev)                       ║
  ║  2. Teste a edição de ordens de serviço                     ║
  ║  3. Verifique se todos os campos são salvos                 ║
  ║                                                              ║
  ╚══════════════════════════════════════════════════════════════╝
    `, 'green')
  } else {
    logWarning(`⚠️  ${sucessos} correções aplicadas, ${falhas} falharam`)
    logInfo('Verifique os erros acima e aplique as correções manualmente se necessário')
  }
  
  logInfo('Para mais detalhes, consulte o arquivo CORREÇÕES_DEFINITIVAS.md')
}

// Executar script
main().catch(error => {
  logError(`Erro fatal: ${error.message}`)
  process.exit(1)
})