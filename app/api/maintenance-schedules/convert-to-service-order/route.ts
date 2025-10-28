import { NextRequest, NextResponse } from 'next/server'
import mysql from 'mysql2/promise'

// Database connection configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root_password',
  database: process.env.DB_NAME || 'hospital_maintenance',
  port: parseInt(process.env.DB_PORT || '3307'),
  charset: 'utf8mb4',
  timezone: '+00:00',
  connectTimeout: 10000,
  acquireTimeout: 10000,
  timeout: 10000,
  typeCast: function (field: any, next: any) {
    if (field.type === 'VAR_STRING' || field.type === 'STRING') {
      return field.string();
    }
    return next();
  }
}

// POST - Converter agendamento em ordem de serviço
export async function POST(request: NextRequest) {
  console.log('🚀 ENDPOINT CONVERT-TO-SERVICE-ORDER CHAMADO!');
  console.log('🔄 API /api/maintenance-schedules/convert-to-service-order - Iniciando conversão...');
  console.log('📊 Request URL:', request.url);
  console.log('📊 Request method:', request.method);
  
  let connection;
  
  try {
    const body = await request.json()
    console.log('📊 Body recebido (raw):', body);
    console.log('📊 Tipo do body:', typeof body);
    console.log('📊 Body é array?', Array.isArray(body));
    
    const { scheduleId, userId } = body

    console.log('📊 Dados extraídos:', { scheduleId, userId, scheduleIdType: typeof scheduleId, userIdType: typeof userId });

    // Validações básicas
    if (!scheduleId) {
      return NextResponse.json(
        { success: false, error: 'ID do agendamento é obrigatório' },
        { status: 400 }
      )
    }

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'ID do usuário é obrigatório' },
        { status: 400 }
      )
    }

    // Validar se os IDs são números válidos
    const numericScheduleId = parseInt(scheduleId);
    const numericUserId = parseInt(userId);
    
    if (isNaN(numericScheduleId) || isNaN(numericUserId)) {
      return NextResponse.json(
        { success: false, error: 'scheduleId e userId devem ser números válidos' },
        { status: 400 }
      )
    }

    console.log(`Iniciando conversão do agendamento ${numericScheduleId} para ordem de serviço`);

    connection = await mysql.createConnection(dbConfig);
    
    // Usar stored procedure para conversão
    console.log('Chamando stored procedure ConvertScheduleToServiceOrder');
    
    try {
      const [results] = await connection.execute(
        'CALL ConvertScheduleToServiceOrder(?, ?, @service_order_id, @success, @message)',
        [numericScheduleId, numericUserId]
      );
      
      // Obter os valores de saída
      const [outputResults] = await connection.execute(
        'SELECT @service_order_id as service_order_id, @success as success, @message as message'
      );
      
      const output = outputResults[0] as any;
      
      console.log('Resultado da stored procedure:', output);
      
      if (!output.success) {
        return NextResponse.json(
          { success: false, error: output.message || 'Erro na conversão' },
          { status: 400 }
        );
      }

      // Buscar o número da OS gerada pela stored procedure
      const [orderResult] = await connection.execute(
        'SELECT order_number FROM service_orders WHERE id = ?',
        [output.service_order_id]
      );
      
      const orderNumber = orderResult.length > 0 ? orderResult[0].order_number : 'N/A';

      return NextResponse.json({
        success: true,
        message: output.message,
        data: {
          serviceOrderId: output.service_order_id,
          orderNumber: orderNumber
        }
      });
      
    } catch (procedureError) {
      console.error('Erro na stored procedure:', procedureError);
      
      // Se a stored procedure não existir, usar método alternativo
      if (procedureError.code === 'ER_SP_DOES_NOT_EXIST') {
        console.log('Stored procedure não existe, usando método alternativo...');
        return await convertUsingDirectMethod(connection, numericScheduleId, numericUserId);
      }
      
      throw procedureError;
    }

  } catch (error) {
    console.error('Erro ao converter agendamento para ordem de serviço:', error);
    
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor ao converter agendamento' },
      { status: 500 }
    );
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Método alternativo de conversão (código original simplificado)
async function convertUsingDirectMethod(connection: any, scheduleId: number, userId: number) {
  try {
    await connection.beginTransaction();
    
    // Buscar agendamento
    const [scheduleRows] = await connection.execute(`
      SELECT 
        ms.*,
        e.name as equipment_name,
        e.code as equipment_code,
        e.sector_id,
        e.subsector_id,
        s.name as sector_name,
        ss.name as subsector_name
      FROM maintenance_schedules ms
      LEFT JOIN equipment e ON ms.equipment_id = e.id
      LEFT JOIN sectors s ON e.sector_id = s.id
      LEFT JOIN subsectors ss ON e.subsector_id = ss.id
      WHERE ms.id = ?
    `, [scheduleId]);

    if (!scheduleRows || scheduleRows.length === 0) {
      await connection.rollback();
      return NextResponse.json(
        { success: false, error: 'Agendamento não encontrado' },
        { status: 404 }
      );
    }

    const schedule = scheduleRows[0] as any;

    // Verificar se já existe OS
    const [existingOrderRows] = await connection.execute(`
      SELECT id FROM service_orders WHERE schedule_id = ?
    `, [scheduleId]);

    if (existingOrderRows && existingOrderRows.length > 0) {
      await connection.rollback();
      return NextResponse.json(
        { success: false, error: 'Já existe uma ordem de serviço para este agendamento' },
        { status: 400 }
      );
    }

    // Gerar número da OS sequencial por ano
    const currentYear = new Date().getFullYear();
    
    // Buscar o último número de OS do ano atual
    const [lastOrderResult] = await connection.execute(`
      SELECT order_number 
      FROM service_orders 
      WHERE YEAR(created_at) = ? 
      ORDER BY id DESC 
      LIMIT 1
    `, [currentYear]);
    
    let nextNumber = 1;
    
    if (Array.isArray(lastOrderResult) && lastOrderResult.length > 0) {
      const lastOrder = lastOrderResult[0] as { order_number: string };
      // Extrai o número sequencial do formato OS-XXX/YYYY
      const match = lastOrder.order_number.match(/OS-(\d+)\/\d{4}/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }
    
    // Formatar o número com 2 dígitos (01, 02, etc.)
    const formattedNumber = nextNumber.toString().padStart(2, '0');
    const orderNumber = `OS-${formattedNumber}/${currentYear}`;
    
    // Inserir ordem de serviço
    const insertQuery = `
      INSERT INTO service_orders (
        order_number,
        equipment_id,
        company_id,
        maintenance_type_id,
        description,
        priority,
        status,
        requested_date,
        scheduled_date,
        observations,
        created_by,
        assigned_to,
        schedule_id,
        type,
        cost,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;
    
    const [insertResult] = await connection.execute(insertQuery, [
      orderNumber,
      schedule.equipment_id,
      schedule.company_id || 1, // Usar company_id do agendamento
      1, // maintenance_type_id
      schedule.description || `Ordem de serviço gerada a partir do agendamento #${scheduleId}`,
      'MEDIA',
      'EM_ANDAMENTO', // Mudando para um status que sabemos que funciona
      schedule.scheduled_date ? new Date(schedule.scheduled_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      schedule.scheduled_date ? new Date(schedule.scheduled_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      'Convertido automaticamente do agendamento',
      userId,
      schedule.assigned_user_id,
      scheduleId,
      'CORRETIVA',
      schedule.estimated_cost || 0.00
    ]);

    const serviceOrderId = insertResult.insertId;

    // Atualizar status do agendamento
    await connection.execute(`
      UPDATE maintenance_schedules 
      SET status = 'CONVERTIDA', updated_at = NOW()
      WHERE id = ?
    `, [scheduleId]);

    await connection.commit();

    return NextResponse.json({
      success: true,
      message: `Ordem de serviço ${orderNumber} criada com sucesso`,
      data: {
        serviceOrderId,
        orderNumber
      }
    });

  } catch (error) {
    await connection.rollback();
    throw error;
  }
}