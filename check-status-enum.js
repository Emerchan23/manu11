const mysql = require('mysql2/promise');

async function checkStatusEnum() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'hospital_maintenance'
    });

    console.log('🔍 Verificando ENUM de status atual...');
    
    const [result] = await connection.execute(`
      SELECT COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'hospital_maintenance' 
      AND TABLE_NAME = 'service_orders' 
      AND COLUMN_NAME = 'status'
    `);
    
    console.log('📋 ENUM atual:', result[0]?.COLUMN_TYPE);
    
    // Verificar se REJEITADA está incluída
    const enumValues = result[0]?.COLUMN_TYPE;
    const hasRejeitada = enumValues && enumValues.includes('REJEITADA');
    
    console.log('✅ Status REJEITADA incluído:', hasRejeitada);
    
    if (!hasRejeitada) {
      console.log('❌ PROBLEMA ENCONTRADO: Status REJEITADA não está no ENUM!');
      console.log('🔧 Executando correção...');
      
      await connection.execute(`
        ALTER TABLE service_orders 
        MODIFY COLUMN status ENUM('ABERTA','EM_ANDAMENTO','AGUARDANDO_APROVACAO','APROVADA','REJEITADA','CONCLUIDA','CANCELADA','ATRASADA') 
        DEFAULT 'ABERTA'
      `);
      
      console.log('✅ ENUM corrigido com sucesso!');
      
      // Verificar novamente
      const [newResult] = await connection.execute(`
        SELECT COLUMN_TYPE 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = 'hospital_maintenance' 
        AND TABLE_NAME = 'service_orders' 
        AND COLUMN_NAME = 'status'
      `);
      
      console.log('📋 ENUM após correção:', newResult[0]?.COLUMN_TYPE);
    }
    
    await connection.end();
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

checkStatusEnum();