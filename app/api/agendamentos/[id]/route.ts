import { NextRequest, NextResponse } from 'next/server'
import mysql from 'mysql2/promise'

// Configuração do banco de dados
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root_password',
  database: process.env.DB_NAME || 'hospital_maintenance',
  port: parseInt(process.env.DB_PORT || '3307'),
  charset: 'utf8mb4'
}

// GET - Buscar agendamento específico
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params
    console.log('🔄 API /api/agendamentos/[id] - Buscando agendamento:', id);

    connection = await mysql.createConnection(dbConfig);

    const [scheduleResult] = await connection.execute(`
      SELECT 
        ms.*,
        e.name as equipment_name,
        e.model as equipment_model,
        u.full_name as assigned_user_name,
        creator.full_name as created_by_name,
        c.name as company_name,
        mp.name as maintenance_plan_name
      FROM maintenance_schedules ms
      LEFT JOIN equipment e ON ms.equipment_id = e.id
      LEFT JOIN users u ON ms.assigned_user_id = u.id
      LEFT JOIN users creator ON ms.created_by = creator.id
      LEFT JOIN companies c ON ms.company_id = c.id
      LEFT JOIN maintenance_plans mp ON ms.maintenance_plan_id = mp.id
      WHERE ms.id = ?
    `, [id])

    if (scheduleResult.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Agendamento não encontrado' },
        { status: 404 }
      )
    }

    console.log('✅ Agendamento encontrado:', scheduleResult[0].id);
    console.log('🔍 Dados completos do agendamento:', JSON.stringify(scheduleResult[0], null, 2));
    console.log('🔧 Campo maintenance_type:', scheduleResult[0].maintenance_type);
    console.log('🔧 Tipo do maintenance_type:', typeof scheduleResult[0].maintenance_type);
    console.log('🔧 maintenance_type é null?', scheduleResult[0].maintenance_type === null);
    console.log('🔧 maintenance_type é undefined?', scheduleResult[0].maintenance_type === undefined);
    console.log('🔧 maintenance_type é string vazia?', scheduleResult[0].maintenance_type === '');

    return NextResponse.json({
      success: true,
      data: scheduleResult[0]
    })

  } catch (error) {
    console.error('❌ Erro ao buscar agendamento:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// PUT - Atualizar agendamento
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  console.log('🚀 PUT /api/agendamentos/[id] - Iniciando atualização');
  console.log('📋 ID do agendamento:', id);
  
  let connection;
  try {
    const body = await request.json()
    console.log('🔄 PUT Request - Atualizando agendamento ID:', id);
    console.log('📝 Dados recebidos (RAW):', JSON.stringify(body, null, 2));
    console.log('📝 Headers recebidos:', JSON.stringify(request.headers, null, 2));

    const {
      equipment_id,
      company_id,
      maintenance_type,
      maintenance_plan_id, // 🔧 CORREÇÃO: Usar maintenance_plan_id em vez de maintenance_plan
      scheduled_date,
      scheduled_time,
      priority,
      assigned_user_id, // 🔧 CORREÇÃO: Usar assigned_user_id em vez de responsible_user_id
      estimated_cost,
      description,
      observations,
      status
    } = body

    // 🔍 LOG DETALHADO: Rastrear TODOS os campos
    console.log('🔧 CAMPOS EXTRAÍDOS DO BODY:');
    console.log('  - equipment_id:', equipment_id, '(tipo:', typeof equipment_id, ')');
    console.log('  - company_id:', company_id, '(tipo:', typeof company_id, ')');
    console.log('  - maintenance_type:', maintenance_type, '(tipo:', typeof maintenance_type, ')');
    console.log('  - maintenance_plan_id:', maintenance_plan_id, '(tipo:', typeof maintenance_plan_id, ')');
    console.log('  - scheduled_date:', scheduled_date, '(tipo:', typeof scheduled_date, ')');
    console.log('  - scheduled_time:', scheduled_time, '(tipo:', typeof scheduled_time, ')');
    console.log('  - priority:', priority, '(tipo:', typeof priority, ')');
    console.log('  - assigned_user_id:', assigned_user_id, '(tipo:', typeof assigned_user_id, ')');
    console.log('  - estimated_cost:', estimated_cost, '(tipo:', typeof estimated_cost, ')');
    console.log('  - description:', description, '(tipo:', typeof description, ')');
    console.log('  - observations:', observations, '(tipo:', typeof observations, ')');
    console.log('  - status:', status, '(tipo:', typeof status, ')');

    // 🔍 LOG DETALHADO: Rastrear maintenance_type
    console.log('🔧 MAINTENANCE_TYPE DEBUG:');
    console.log('  - Valor recebido:', maintenance_type);
    console.log('  - Tipo:', typeof maintenance_type);
    console.log('  - É undefined?', maintenance_type === undefined);
    console.log('  - É null?', maintenance_type === null);
    console.log('  - É string vazia?', maintenance_type === '');
    console.log('  - Valor JSON:', JSON.stringify(maintenance_type));

    // Processar estimated_cost se fornecido
    let processedEstimatedCost = estimated_cost;
    if (estimated_cost !== undefined && estimated_cost !== null) {
      if (typeof estimated_cost === 'string') {
        // Remover formatação monetária (R$, pontos, vírgulas)
        const cleanValue = estimated_cost.replace(/[R$\s.]/g, '').replace(',', '.');
        processedEstimatedCost = parseFloat(cleanValue);
        console.log('💰 Custo estimado processado:', estimated_cost, '->', processedEstimatedCost);
      }
    }

    connection = await mysql.createConnection(dbConfig);

    // 🔧 CORREÇÃO: Mapear ID do tipo de manutenção para valor ENUM
    let mappedMaintenanceType = maintenance_type;
    if (maintenance_type !== undefined && maintenance_type !== null && maintenance_type !== '') {
      // Buscar o tipo de manutenção na tabela maintenance_types para obter a categoria
      const [maintenanceTypeResult] = await connection.execute(
        'SELECT category FROM maintenance_types WHERE id = ?',
        [maintenance_type]
      );
      
      if (maintenanceTypeResult.length > 0) {
        const category = maintenanceTypeResult[0].category;
        
        // Mapear categoria para valor ENUM da tabela maintenance_schedules
        const categoryToEnumMap = {
          'PREVENTIVA': 'PREVENTIVA',
          'CORRETIVA': 'CORRETIVA', 
          'PREDITIVA': 'PREDITIVA',
          'EMERGENCIAL': 'CORRETIVA', // Emergencial é considerada corretiva
          'preventiva': 'PREVENTIVA',
          'corretiva': 'CORRETIVA', 
          'preditiva': 'PREDITIVA',
          'emergencial': 'CORRETIVA',
          'calibracao': 'PREVENTIVA', // Calibração é considerada preventiva
          'instalacao': 'PREVENTIVA', // Instalação é considerada preventiva
          'desinstalacao': 'CORRETIVA', // Desinstalação é considerada corretiva
          'consultoria': 'PREVENTIVA' // Consultoria é considerada preventiva
        };
        
        mappedMaintenanceType = categoryToEnumMap[category] || 'PREVENTIVA';
        
        console.log('🔧 MAPEAMENTO MAINTENANCE_TYPE:');
        console.log('  - ID recebido:', maintenance_type);
        console.log('  - Categoria encontrada:', category);
        console.log('  - Valor ENUM mapeado:', mappedMaintenanceType);
      } else {
        console.log('❌ Tipo de manutenção não encontrado para ID:', maintenance_type);
        // Usar valor padrão se não encontrar
        mappedMaintenanceType = 'PREVENTIVA';
      }
    }

    // Verificar se o agendamento existe
    console.log('🔍 Verificando se agendamento existe...');
    const [scheduleCheck] = await connection.execute(
      'SELECT id FROM maintenance_schedules WHERE id = ?',
      [id]
    )
    console.log('📋 Resultado da verificação:', scheduleCheck);

    if (scheduleCheck.length === 0) {
      console.error('❌ Agendamento não encontrado para ID:', id);
      return NextResponse.json(
        { success: false, error: 'Agendamento não encontrado' },
        { status: 404 }
      )
    }

    console.log('✅ Agendamento encontrado, prosseguindo com atualização...');

    // Construir query de atualização dinamicamente
    const updates = []
    const params = []

    if (equipment_id !== undefined) {
      updates.push('equipment_id = ?')
      params.push(equipment_id)
    }
    if (mappedMaintenanceType !== undefined) {
      console.log('🔧 Adicionando maintenance_type ao update:', mappedMaintenanceType, 'tipo:', typeof mappedMaintenanceType);
      updates.push('maintenance_type = ?')
      params.push(mappedMaintenanceType)
    }
    if (description !== undefined) {
      updates.push('description = ?')
      params.push(description)
    }
    if (scheduled_date !== undefined) {
      updates.push('scheduled_date = ?')
      // Converter data ISO para formato MySQL
      const formattedDate = new Date(scheduled_date).toISOString().slice(0, 19).replace('T', ' ')
      console.log('📅 Data formatada para MySQL:', scheduled_date, '->', formattedDate);
      params.push(formattedDate)
    }
    if (priority !== undefined) {
      updates.push('priority = ?')
      params.push(priority)
    }
    if (assigned_user_id !== undefined) {
      console.log('👤 ASSIGNED_USER_ID DEBUG:');
      console.log('  - Valor recebido:', assigned_user_id);
      console.log('  - Tipo:', typeof assigned_user_id);
      console.log('  - É undefined?', assigned_user_id === undefined);
      console.log('  - É null?', assigned_user_id === null);
      console.log('  - É string vazia?', assigned_user_id === '');
      console.log('  - Valor JSON:', JSON.stringify(assigned_user_id));
      
      updates.push('assigned_user_id = ?')
      params.push(assigned_user_id)
    }
    if (processedEstimatedCost !== undefined) {
      console.log('💰 Adicionando estimated_cost ao update:', processedEstimatedCost, 'tipo:', typeof processedEstimatedCost);
      updates.push('estimated_cost = ?')
      params.push(processedEstimatedCost)
    }
    if (status !== undefined) {
      updates.push('status = ?')
      params.push(status)
    }
    if (company_id !== undefined) {
      updates.push('company_id = ?')
      params.push(company_id)
    }
    if (maintenance_plan_id !== undefined) {
      console.log('🔧 MAINTENANCE_PLAN_ID DEBUG:');
      console.log('  - Valor recebido:', maintenance_plan_id);
      console.log('  - Tipo:', typeof maintenance_plan_id);
      console.log('  - É undefined?', maintenance_plan_id === undefined);
      console.log('  - É null?', maintenance_plan_id === null);
      console.log('  - É string vazia?', maintenance_plan_id === '');
      console.log('  - Valor JSON:', JSON.stringify(maintenance_plan_id));
      
      updates.push('maintenance_plan_id = ?')
      params.push(maintenance_plan_id)
    }
    if (observations !== undefined) {
      updates.push('observations = ?')
      params.push(observations)
    }

    // Sempre atualizar updated_at
    updates.push('updated_at = NOW()')

    if (updates.length === 1) { // Só tem updated_at
      return NextResponse.json(
        { success: false, error: 'Nenhum campo para atualizar foi fornecido' },
        { status: 400 }
      )
    }

    const updateQuery = `UPDATE maintenance_schedules SET ${updates.join(', ')} WHERE id = ?`
    params.push(id)

    console.log('🔄 Executando query de atualização:', updateQuery);
    console.log('📊 Parâmetros:', params);
    console.log('🔧 MAINTENANCE_TYPE na query - Posição no array params:', params.indexOf(mappedMaintenanceType));
    console.log('🔧 MAINTENANCE_TYPE - Valor que será salvo:', mappedMaintenanceType);

    const [updateResult] = await connection.execute(updateQuery, params)
    
    console.log('✅ Resultado da atualização:', updateResult);
    console.log('📈 Linhas afetadas:', (updateResult as any).affectedRows);

    if ((updateResult as any).affectedRows === 0) {
      return NextResponse.json(
        { success: false, error: 'Nenhuma linha foi atualizada' },
        { status: 400 }
      )
    }

    // Buscar o agendamento atualizado
    const [updatedSchedule] = await connection.execute(`
      SELECT 
        ms.*,
        e.name as equipment_name,
        e.model as equipment_model,
        u.full_name as assigned_user_name,
        creator.full_name as created_by_name,
        c.name as company_name,
        mp.name as maintenance_plan_name
      FROM maintenance_schedules ms
      LEFT JOIN equipment e ON ms.equipment_id = e.id
      LEFT JOIN users u ON ms.assigned_user_id = u.id
      LEFT JOIN users creator ON ms.created_by = creator.id
      LEFT JOIN companies c ON ms.company_id = c.id
      LEFT JOIN maintenance_plans mp ON ms.maintenance_plan_id = mp.id
      WHERE ms.id = ?
    `, [id])

    console.log('✅ Agendamento atualizado com sucesso:', id);

    return NextResponse.json({
      success: true,
      data: updatedSchedule[0],
      message: 'Agendamento atualizado com sucesso'
    })

  } catch (error) {
    console.error('❌ Erro ao atualizar agendamento:', error)
    
    // Tratamento de erros específicos
    let errorMessage = 'Erro interno do servidor ao atualizar agendamento'
    
    if (error.message.includes('estimated_cost')) {
      errorMessage = 'Erro no processamento do custo estimado. Verifique o formato do valor.'
    } else if (error.message.includes('Data too long')) {
      errorMessage = 'Um ou mais campos contêm dados muito longos'
    } else if (error.message.includes('foreign key constraint')) {
      errorMessage = 'Referência inválida para equipamento, usuário ou empresa'
    } else if (error.message.includes('Duplicate entry')) {
      errorMessage = 'Já existe um agendamento com essas informações'
    }
    
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    )
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// DELETE - Deletar agendamento
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id } = await params
    console.log('🔄 API /api/agendamentos/[id] - Deletando agendamento:', id);

    connection = await mysql.createConnection(dbConfig);

    // Verificar se o agendamento existe
    const [scheduleCheck] = await connection.execute(
      'SELECT id, status FROM maintenance_schedules WHERE id = ?',
      [id]
    )

    if (scheduleCheck.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Agendamento não encontrado' },
        { status: 404 }
      )
    }

    const schedule = scheduleCheck[0]

    // Impedir exclusão de agendamentos concluídos
    if (schedule.status === 'COMPLETED' || schedule.status === 'completed') {
      return NextResponse.json(
        { success: false, error: 'Não é possível deletar agendamentos concluídos' },
        { status: 400 }
      )
    }

    // Deletar o agendamento
    const [deleteResult] = await connection.execute('DELETE FROM maintenance_schedules WHERE id = ?', [id])

    console.log('✅ Agendamento deletado com sucesso:', id);

    return NextResponse.json({
      success: true,
      message: 'Agendamento deletado com sucesso'
    })

  } catch (error) {
    console.error('❌ Erro ao deletar agendamento:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor ao deletar agendamento' },
      { status: 500 }
    )
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}