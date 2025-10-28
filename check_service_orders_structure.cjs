const mysql = require('mysql2/promise');

async function checkServiceOrdersStructure() {
  try {
    const conn = await mysql.createConnection({
      host: '172.18.0.2',
      user: 'root',
      password: 'root_password',
      database: 'hospital_maintenance'
    });

    console.log('=== ESTRUTURA DA TABELA service_orders ===');
    const [columns] = await conn.execute('DESCRIBE service_orders');
    console.table(columns);

    console.log('\n=== VERIFICAR STORED PROCEDURE ===');
    const [procedures] = await conn.execute(`SHOW PROCEDURE STATUS WHERE Name = 'ConvertScheduleToServiceOrder'`);
    console.log('Stored procedure exists:', procedures.length > 0);

    console.log('\n=== VERIFICAR DADOS DE TESTE ===');
    const [schedules] = await conn.execute('SELECT id, status, description FROM maintenance_schedules WHERE id = 1182');
    console.log('Schedule 1182:', schedules[0] || 'Não encontrado');

    await conn.end();
  } catch(e) {
    console.error('Erro:', e.message);
    process.exit(1);
  }
}

checkServiceOrdersStructure();