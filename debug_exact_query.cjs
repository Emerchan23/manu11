const mysql = require('mysql2/promise');

async function debugExactQuery() {
  try {
    const conn = await mysql.createConnection({
      host: '172.18.0.2',
      user: 'root',
      password: 'root_password',
      database: 'hospital_maintenance'
    });

    console.log('=== TESTANDO QUERY EXATA DO CÓDIGO ===');
    
    // Query exata do código
    const insertQuery = `
      INSERT INTO service_orders (
        order_number,
        equipment_id,
        company_id,
        maintenance_type_id,
        description,
        priority,
        status,
        scheduled_date,
        scheduled_time,
        notes,
        created_by,
        assigned_to,
        schedule_id,
        type,
        cost,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;
    
    // Valores exatos que seriam passados
    const values = [
      'OS-TEST-001',  // orderNumber
      1,              // schedule.equipment_id
      1,              // company_id
      1,              // maintenance_type_id
      'Ordem de serviço gerada a partir do agendamento #1182', // description
      'MEDIA',        // priority
      'EM_ANDAMENTO', // status
      '2025-01-12',   // scheduled_date
      '2025-01-12 21:00:00', // scheduled_time
      'Convertido automaticamente do agendamento', // notes
      1,              // userId
      null,           // assigned_user_id
      1182,           // scheduleId
      'CORRETIVA',    // type
      0.00            // cost
    ];
    
    console.log('Valores a serem inseridos:', values);
    
    try {
      const [result] = await conn.execute(insertQuery, values);
      console.log('✅ Insert bem-sucedido:', result.insertId);
      
      // Limpar teste
      await conn.execute('DELETE FROM service_orders WHERE id = ?', [result.insertId]);
      console.log('✅ Teste limpo');
      
    } catch (insertError) {
      console.error('❌ Erro no insert:', insertError.message);
      console.error('SQL State:', insertError.sqlState);
      console.error('SQL Message:', insertError.sqlMessage);
      console.error('Errno:', insertError.errno);
    }

    await conn.end();
  } catch(e) {
    console.error('Erro de conexão:', e.message);
    process.exit(1);
  }
}

debugExactQuery();