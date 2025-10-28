const mysql = require('mysql2/promise');

async function checkEnumValues() {
  try {
    const conn = await mysql.createConnection({
      host: '172.18.0.2',
      user: 'root',
      password: 'root_password',
      database: 'hospital_maintenance'
    });

    console.log('=== VERIFICANDO ENUM DA COLUNA STATUS ===');
    
    // Verificar definição da coluna status
    const [columns] = await conn.execute(`
      SELECT COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'hospital_maintenance' 
      AND TABLE_NAME = 'service_orders' 
      AND COLUMN_NAME = 'status'
    `);
    
    console.log('Definição da coluna status:', columns[0]?.COLUMN_TYPE);
    
    // Verificar se existe algum valor 'ABERTA' na tabela
    const [existing] = await conn.execute(`
      SELECT COUNT(*) as count 
      FROM service_orders 
      WHERE status = 'ABERTA'
    `);
    
    console.log('Registros existentes com status ABERTA:', existing[0]?.count);
    
    // Testar insert direto com diferentes valores
    const testValues = ['ABERTA', 'PENDENTE', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA'];
    
    for (const status of testValues) {
      try {
        const [result] = await conn.execute(`
          INSERT INTO service_orders (
            order_number, equipment_id, company_id, maintenance_type_id,
            description, priority, status, created_by
          ) VALUES (?, 1, 1, 1, 'Teste', 'MEDIA', ?, 1)
        `, [`TEST-${status}`, status]);
        
        console.log(`✅ Status '${status}' aceito - ID: ${result.insertId}`);
        
        // Limpar
        await conn.execute('DELETE FROM service_orders WHERE id = ?', [result.insertId]);
        
      } catch (error) {
        console.log(`❌ Status '${status}' rejeitado: ${error.message}`);
      }
    }

    await conn.end();
  } catch(e) {
    console.error('Erro:', e.message);
    process.exit(1);
  }
}

checkEnumValues();