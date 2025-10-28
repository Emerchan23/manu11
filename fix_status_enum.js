const mysql = require('mysql2/promise');

async function fixStatusEnum() {
  try {
    const conn = await mysql.createConnection({
      host: 'db',
      user: 'root',
      password: 'root',
      database: 'maintenance_system'
    });

    await conn.execute(`
      ALTER TABLE service_orders 
      MODIFY COLUMN status ENUM('ABERTA', 'EM_ANDAMENTO', 'AGUARDANDO_PECA', 'CONCLUIDA', 'CANCELADA', 'ATRASADA') 
      DEFAULT 'ABERTA'
    `);

    console.log('Status ENUM atualizado com sucesso');
    await conn.end();
  } catch(e) {
    console.error('Erro:', e.message);
    process.exit(1);
  }
}

fixStatusEnum();