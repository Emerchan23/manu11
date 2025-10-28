const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'sistema_manutencao'
};

async function checkServiceOrdersTable() {
  try {
    const connection = await mysql.createConnection(dbConfig);
    
    console.log('🔍 Verificando estrutura da tabela service_orders...');
    const [columns] = await connection.execute('DESCRIBE service_orders');
    console.log('📋 Colunas da tabela service_orders:');
    columns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} ${col.Null === 'NO' ? '(NOT NULL)' : '(NULL)'} ${col.Key ? '(' + col.Key + ')' : ''}`);
    });
    
    console.log('\n🔍 Verificando dados existentes...');
    const [rows] = await connection.execute('SELECT COUNT(*) as total FROM service_orders');
    console.log(`📊 Total de ordens de serviço: ${rows[0].total}`);
    
    console.log('\n🔍 Verificando últimas ordens criadas...');
    const [lastOrders] = await connection.execute('SELECT id, order_number, description, status, created_at FROM service_orders ORDER BY created_at DESC LIMIT 5');
    console.log('📋 Últimas 5 ordens:');
    lastOrders.forEach(order => {
      console.log(`  - ID: ${order.id}, Número: ${order.order_number}, Status: ${order.status}, Criada em: ${order.created_at}`);
    });
    
    await connection.end();
  } catch (error) {
    console.error('❌ Erro:', error.message);
    console.error('Stack:', error.stack);
  }
}

checkServiceOrdersTable