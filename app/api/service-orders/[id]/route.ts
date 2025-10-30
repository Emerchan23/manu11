import { NextRequest, NextResponse } from 'next/server'
import { query } from '../../../../lib/db'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    const selectQuery = `
      SELECT 
        so.*,
        e.name as equipment_name,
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

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  console.log('🔄 PUT /api/service-orders/[id] - Iniciando atualização')
  
  try {
    const { id } = await params
    console.log('📋 ID da ordem:', id)
    
    const body = await request.json()
    console.log('📥 Dados recebidos:', JSON.stringify(body, null, 2))
    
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

    console.log('🔍 Campos extraídos:')
    console.log('  - equipmentId:', equipmentId, '(tipo:', typeof equipmentId, ')')
    console.log('  - companyId:', companyId, '(tipo:', typeof companyId, ')')
    console.log('  - description:', description, '(tipo:', typeof description, ')')
    console.log('  - priority:', priority, '(tipo:', typeof priority, ')')
    console.log('  - status:', status, '(tipo:', typeof status, ')')
    console.log('  - cost:', cost, '(tipo:', typeof cost, ')')
    console.log('  - scheduledDate:', scheduledDate, '(tipo:', typeof scheduledDate, ')')
    console.log('  - completionDate:', completionDate, '(tipo:', typeof completionDate, ')')
    console.log('  - observations:', observations, '(tipo:', typeof observations, ')')
    console.log('  - assignedTo:', assignedTo, '(tipo:', typeof assignedTo, ')')
    console.log('  - maintenanceTypeId:', maintenanceTypeId, '(tipo:', typeof maintenanceTypeId, ')')

    // Validação de campos obrigatórios
    if (!equipmentId || !description || !priority || !status) {
      console.error('❌ Validação falhou - campos obrigatórios ausentes')
      console.error('  - equipmentId presente:', !!equipmentId)
      console.error('  - description presente:', !!description)
      console.error('  - priority presente:', !!priority)
      console.error('  - status presente:', !!status)
      
      return NextResponse.json(
        { error: 'Campos obrigatórios: equipamento, descrição, prioridade e status' },
        { status: 400 }
      )
    }

    console.log('✅ Validação de campos obrigatórios passou')

    // Função para converter data DD/MM/YYYY para YYYY-MM-DD
    const convertDateToISO = (dateStr: string | null | undefined): string | null => {
      console.log('📅 Convertendo data:', dateStr)
      
      if (!dateStr || dateStr.trim() === '') {
        console.log('📅 Data vazia, retornando null')
        return null
      }
      
      // Se já está no formato ISO (YYYY-MM-DD), retorna como está
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        console.log('📅 Data já no formato ISO:', dateStr)
        return dateStr
      }
      
      // Se está no formato DD/MM/YYYY, converte
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
        const [day, month, year] = dateStr.split('/')
        const isoDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
        console.log('📅 Data convertida de', dateStr, 'para', isoDate)
        return isoDate
      }
      
      console.log('📅 Formato de data não reconhecido:', dateStr)
      return null
    }

    // Converter datas se fornecidas
    const scheduledDateISO = convertDateToISO(scheduledDate)
    const completionDateISO = convertDateToISO(completionDate)

    console.log('📅 Datas convertidas:')
    console.log('  - scheduledDateISO:', scheduledDateISO)
    console.log('  - completionDateISO:', completionDateISO)

    // Mapear maintenance_type_id para o campo type ENUM
    let typeValue = null
    if (maintenanceTypeId) {
      // Buscar a categoria do tipo de manutenção
      const [maintenanceType] = await query('SELECT category FROM maintenance_types WHERE id = ?', [maintenanceTypeId])
      if (maintenanceType && maintenanceType.category) {
        typeValue = maintenanceType.category // Já está no formato correto (PREVENTIVA, CORRETIVA, etc.)
        console.log('🔧 Tipo de manutenção mapeado:', maintenanceTypeId, '->', typeValue)
      }
    }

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
        type = ?,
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
      typeValue,
      id
    ]

    console.log('🔄 Executando query de atualização:')
    console.log('Query:', updateQuery)
    console.log('Valores:', JSON.stringify(updateValues, null, 2))

    const updateResult = await query(updateQuery, updateValues)
    console.log('✅ Query de atualização executada com sucesso:', updateResult)

    // Buscar a ordem de serviço atualizada com JOINs (SEM a coluna e.tag que não existe)
    const selectQuery = `
      SELECT 
        so.*,
        e.name as equipment_name,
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

    console.log('🔍 Buscando ordem atualizada com query:', selectQuery)
    console.log('🔍 Parâmetro ID:', id)

    const [updatedOrder] = await query(selectQuery, [id])
    console.log('📋 Ordem atualizada encontrada:', !!updatedOrder)

    if (!updatedOrder) {
      console.error('❌ Ordem de serviço não encontrada após atualização')
      return NextResponse.json(
        { error: 'Ordem de serviço não encontrada após atualização' },
        { status: 404 }
      )
    }

    console.log('✅ Sucesso! Retornando resposta positiva')
    const response = {
      success: true,
      data: updatedOrder,
      message: 'Ordem de serviço atualizada com sucesso'
    }
    console.log('📤 Resposta final:', JSON.stringify(response, null, 2))

    return NextResponse.json(response)

  } catch (error) {
    console.error('❌ ERRO CRÍTICO no PUT /api/service-orders/[id]:')
    console.error('❌ Tipo do erro:', error.constructor.name)
    console.error('❌ Mensagem:', error.message)
    console.error('❌ Stack trace:', error.stack)
    console.error('❌ Erro completo:', error)
    
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error.message },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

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
