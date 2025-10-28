const mysql = require('mysql2/promise');

async function debugInsert() {
  try {
    const conn = await mysql.createConnection({
      host: '172.18.0.2',
      user: 'root',
      password: 'root_password',
      database: 'hospital_maintenance'
    });

    console.log('=== TESTE DE INSERT SIMPLES ===');
    
    // Teste com valores mínimos incluindo maintenance_type_id
    const testInsert = `
      INSERT INTO service_orders (
        order_number,
        equipment_id,
        company_id,
        maintenance_type_id,
        description,
        priority,
        status,
        created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    try {
      const [result] = await conn.execute(testInsert, [
        'TEST-001',
        1,
        1,
        1, // maintenance_type_id obrigatório
        'Teste de inserção',
        'MEDIA',
        'ABERTA',
        1
      ]);
      
      console.log('✅ Insert bem-sucedido:', result.insertId);
      
      // Limpar teste
      await conn.execute('DELETE FROM service_orders WHERE order_number = ?', ['TEST-001']);
      console.log('✅ Teste limpo');
      
    } catch (insertError) {
      console.error('❌ Erro no insert:', insertError.message);
      console.error('SQL State:', insertError.sqlState);
      console.error('SQL Message:', insertError.sqlMessage);
    }

    await conn.end();
  } catch(e) {
    console.error('Erro de conexão:', e.message);
    process.exit(1);
  }
}

debugInsert();