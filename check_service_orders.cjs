const mysql = require('mysql2/promise');

async function checkServiceOrders() {
  const connection = await mysql.createConnection({
    host: 'mariadb',
    user: 'root',
    password: 'root_password',
    database: 'hospital_maintenance'
  });

  try {
    console.log('🔍 Verificando ordens de serviço criadas...');
    
    const [rows] = await connection.execute(`
      SELECT id, order_number, status, created_at, schedule_id 
      FROM service_orders 
      ORDER BY id DESC 
      LIMIT 5
    `);
    
    console.log('📋 Últimas 5 ordens de serviço:');
    rows.forEach(row => {
      console.log(`ID: ${row.id}, Número: ${row.order_number}, Status: ${row.status}, Schedule ID: ${row.schedule_id}, Criado em: ${row.created_at}`);
    });
    
    // Verificar se existe ordem para o schedule 1182
    const [scheduleOrders] = await connection.execute(`
      SELECT id, order_number, status, created_at 
      FROM service_orders 
      WHERE schedule_id = 1182
    `);
    
    console.log('\n🎯 Ordens de serviço para o agendamento 1182:');
    if (scheduleOrders.length > 0) {
      scheduleOrders.forEach(row => {
        console.log(`ID: ${row.id}, Número: ${row.order_number}, Status: ${row.status}, Criado em: ${row.created_at}`);
      });
    } else {
      console.log('Nenhuma ordem de serviço encontrada para o agendamento 1182');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await connection.end();
  }
}

checkServiceOrders();