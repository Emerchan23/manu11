const mysql = require('mysql2/promise');

async function debugExactValues() {
  try {
    const conn = await mysql.createConnection({
      host: '172.18.0.2',
      user: 'root',
      password: 'root_password',
      database: 'hospital_maintenance'
    });

    console.log('=== VERIFICANDO DADOS DO AGENDAMENTO 1182 ===');
    
    // Buscar dados exatos do agendamento
    const [schedules] = await conn.execute(`
      SELECT * FROM maintenance_schedules WHERE id = ?
    `, [1182]);
    
    if (schedules.length === 0) {
      console.log('❌ Agendamento 1182 não encontrado');
      return;
    }
    
    const schedule = schedules[0];
    console.log('Dados do agendamento:', JSON.stringify(schedule, null, 2));
    
    // Testar com valores exatos
    const orderNumber = `OS-${String(1182).padStart(6, '0')}/${new Date().getFullYear()}`;
    console.log('Order Number:', orderNumber);
    
    const description = schedule.description || `Ordem de serviço gerada a partir do agendamento #1182`;
    console.log('Description length:', description.length);
    console.log('Description:', description);
    
    // Testar insert com valores exatos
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
        cost
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const values = [
      orderNumber,
      schedule.equipment_id,
      1, // company_id
      1, // maintenance_type_id
      description,
      'MEDIA',
      'EM_ANDAMENTO',
      schedule.scheduled_date || new Date().toISOString().split('T')[0],
      schedule.scheduled_date,
      'Convertido automaticamente do agendamento',
      1, // userId
      schedule.assigned_user_id,
      1182,
      'CORRETIVA',
      0.00
    ];
    
    console.log('\n=== VALORES PARA INSERT ===');
    values.forEach((val, idx) => {
      console.log(`${idx}: ${typeof val} = ${val}`);
    });
    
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
    console.error('Erro:', e.message);
    process.exit(1);
  }
}

debugExactValues();