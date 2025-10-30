import { NextRequest, NextResponse } from 'next/server'
import { formatDateBR, formatDateISO } from '@/lib/date-utils-br'
import { query } from '@/lib/database'

// POST - Atualizar ordem de serviço (usando POST para evitar problemas com PUT)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('=== INICIANDO ATUALIZAÇÃO DE ORDEM DE SERVIÇO ===')
    console.log('🔍 DEBUG - API: ID recebido nos params:', id)
    console.log('🔍 DEBUG - API: tipo do ID:', typeof id)
    console.log('🔍 DEBUG - API: ID é string vazia?', id === '')
    console.log('🔍 DEBUG - API: ID é undefined?', id === undefined)
    console.log('🔍 DEBUG - API: ID é null?', id === null)
    console.log('🔍 DEBUG - API: comprimento do ID:', id?.length)
    
    // Verificar se a ordem existe primeiro
    console.log('Verificando se ordem existe...')
    console.log('🔍 DEBUG - API: Query de verificação: SELECT * FROM service_orders WHERE id = ?')
    console.log('🔍 DEBUG - API: Parâmetro da query:', [id])
    
    const existingOrder = await query('SELECT * FROM service_orders WHERE id = ?', [id])
    console.log('🔍 DEBUG - API: Resultado da query de verificação:', existingOrder)
    console.log('🔍 DEBUG - API: Número de registros encontrados:', existingOrder.length)
    
    if (existingOrder.length === 0) {
      console.log('❌ Ordem de serviço não encontrada:', id)
      console.log('🔍 DEBUG - API: Tentando buscar todas as ordens para debug...')
      
      // Debug: listar algumas ordens existentes
      const allOrders = await query('SELECT id, order_number, status FROM service_orders LIMIT 5')
      console.log('🔍 DEBUG - API: Algumas ordens existentes no banco:', allOrders)
      
      return NextResponse.json(
        { success: false, error: 'Ordem de serviço não encontrada' },
        { status: 404 }
      )
    }

    console.log('✅ Ordem encontrada:', existingOrder[0].id, existingOrder[0].status)

    // Ler o body da requisição
    let body
    try {
      body = await request.json()
      console.log('✅ Body lido com sucesso:', body)
      console.log('🔍 DEBUG - API: Verificando se actualCost está no body:', 'actualCost' in body ? 'SIM' : 'NÃO')
      if ('actualCost' in body) {
        console.log('🔍 DEBUG - API: Valor do actualCost no body:', body.actualCost)
      }
    } catch (error) {
      console.error('❌ Erro ao ler body:', error)
      return NextResponse.json(
        { success: false, error: 'Erro ao processar dados da requisição' },
        { status: 400 }
      )
    }

    if (!body) {
      console.log('❌ Body vazio ou inválido')
      return NextResponse.json(
        { success: false, error: 'Dados da requisição inválidos' },
        { status: 400 }
      )
    }

    const {
      equipmentId,
      companyId,
      maintenanceType,
      maintenanceTypeId,
      description,
      priority,
      status,
      estimatedCost,
      actualCost,
      scheduledDate,
      completionDate,
      observations,
      assignedTo,
      templateId
    } = body

    console.log('Dados extraídos do body:', {
      status,
      equipmentId,
      companyId,
      priority
    })

    // Preparar campos para atualização
    const updateFields = []
    const updateValues = []

    if (equipmentId !== undefined) {
      updateFields.push('equipment_id = ?')
      updateValues.push(equipmentId)
    }

    if (companyId !== undefined) {
      updateFields.push('company_id = ?')
      updateValues.push(companyId)
    }

    if (maintenanceType !== undefined) {
      updateFields.push('type = ?')
      updateValues.push(maintenanceType)
    }

    if (maintenanceTypeId !== undefined) {
      updateFields.push('maintenance_type_id = ?')
      updateValues.push(maintenanceTypeId)
    }

    if (description !== undefined) {
      updateFields.push('description = ?')
      updateValues.push(description)
    }

    if (priority !== undefined) {
      updateFields.push('priority = ?')
      updateValues.push(priority)
    }

    if (status !== undefined) {
      updateFields.push('status = ?')
      updateValues.push(status)
      console.log('🔄 Atualizando status para:', status)
    }

    if (estimatedCost !== undefined) {
      updateFields.push('cost = ?')
      updateValues.push(estimatedCost)
    }

    if (body.cost !== undefined) {
      updateFields.push('cost = ?')
      updateValues.push(body.cost)
    }

    if (body.actualCost !== undefined) {
      updateFields.push('actual_cost = ?')
      updateValues.push(body.actualCost)
      
      // NOVA FUNCIONALIDADE: Quando actualCost é fornecido, também atualizar o campo cost
      // Isso garante que o custo estimado seja atualizado com o valor real do serviço
      updateFields.push('cost = ?')
      updateValues.push(body.actualCost)
      
      console.log('💰 DEBUG - API: body.actualCost recebido:', body.actualCost)
      console.log('💰 DEBUG - API: tipo do body.actualCost:', typeof body.actualCost)
      console.log('💰 DEBUG - API: valor adicionado aos updateValues:', body.actualCost)
      console.log('🔄 DEBUG - API: Atualizando também o campo cost com o mesmo valor:', body.actualCost)
    } else {
      console.log('⚠️ DEBUG - API: body.actualCost não definido no body')
    }

    if (scheduledDate !== undefined) {
      updateFields.push('scheduled_date = ?')
      if (scheduledDate) {
        const formattedDate = formatDateISO(scheduledDate)
        updateValues.push(formattedDate || null)
      } else {
        updateValues.push(null)
      }
    }

    if (completionDate !== undefined) {
      updateFields.push('completion_date = ?')
      console.log('🗓️ Processando data de conclusão:', completionDate)
      if (completionDate) {
        const formattedDate = formatDateISO(completionDate)
        console.log('🗓️ Data formatada:', formattedDate)
        updateValues.push(formattedDate || null)
      } else {
        updateValues.push(null)
      }
    }

    if (observations !== undefined) {
      updateFields.push('observations = ?')
      updateValues.push(observations)
    }

    if (assignedTo !== undefined) {
      updateFields.push('assigned_to = ?')
      updateValues.push(assignedTo)
    }

    if (updateFields.length === 0) {
      console.log('❌ Nenhum campo para atualizar')
      return NextResponse.json(
        { success: false, error: 'Nenhum campo para atualizar' },
        { status: 400 }
      )
    }

    console.log('📝 Campos para atualizar:', updateFields)
    console.log('📊 Valores:', updateValues)

    // Executar atualização
    const updateQuery = `
      UPDATE service_orders 
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `
    
    updateValues.push(id)
    
    console.log('🔍 Query final:', updateQuery)
    console.log('🔍 Valores finais:', updateValues)
    
    const result = await query(updateQuery, updateValues)
    console.log('✅ Resultado da atualização:', result)

    // Buscar ordem atualizada
    console.log('🔍 Buscando ordem atualizada...')
    const updatedOrder = await query(`
      SELECT 
        so.*,
        e.name as equipment_name,
        c.name as company_name,
        u1.name as created_by_name,
        u2.name as assigned_to_name,
        mt.name as maintenance_type_name
      FROM service_orders so
      LEFT JOIN equipment e ON so.equipment_id = e.id
      LEFT JOIN companies c ON so.company_id = c.id
      LEFT JOIN users u1 ON so.created_by = u1.id
      LEFT JOIN users u2 ON so.assigned_to = u2.id
      LEFT JOIN maintenance_types mt ON so.maintenance_type_id = mt.id
      WHERE so.id = ?
    `, [id])

    if (updatedOrder.length === 0) {
      console.log('❌ Erro: ordem não encontrada após atualização')
      return NextResponse.json(
        { success: false, error: 'Erro ao buscar ordem atualizada' },
        { status: 500 }
      )
    }

    const order = updatedOrder[0]
    console.log('✅ Ordem encontrada após atualização:', order.id, order.status)

    // Formatar datas
    const formattedOrder = {
      ...order,
      scheduled_date: order.scheduled_date ? formatDateBR(order.scheduled_date) : null,
      completion_date: order.completion_date ? formatDateBR(order.completion_date) : null,
      created_at: formatDateBR(order.created_at),
      updated_at: formatDateBR(order.updated_at)
    }

    console.log('🎉 Ordem atualizada com sucesso! Status:', formattedOrder.status)

    return NextResponse.json({
      success: true,
      data: formattedOrder,
      message: 'Ordem de serviço atualizada com sucesso!'
    })

  } catch (error) {
    console.error('💥 ERRO CRÍTICO ao atualizar ordem de serviço:', error)
    
    // Verificar se error é uma instância de Error para acessar stack e message
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido'
    const errorStack = error instanceof Error ? error.stack : String(error)
    
    console.error('Stack trace:', errorStack)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor', details: errorMessage },
      { status: 500 }
    )
  }
}