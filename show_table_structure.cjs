const mysql = require('mysql2/promise');

async function showTableStructure() {
  try {
    const conn = await mysql.createConnection({
      host: '172.18.0.2',
      user: 'root',
      password: 'root_password',
      database: 'hospital_maintenance'
    });

    console.log('=== ESTRUTURA DA TABELA service_orders ===');
    
    // Mostrar estrutura completa da tabela
    const [createTable] = await conn.execute('SHOW CREATE TABLE service_orders');
    console.log('CREATE TABLE:', createTable[0]['Create Table']);
    
    console.log('\n=== COLUNAS DA TABELA ===');
    const [columns] = await conn.execute('DESCRIBE service_orders');
    columns.forEach(col => {
      console.log(`${col.Field}: ${col.Type} ${col.Null} ${col.Key} ${col.Default} ${col.Extra}`);
    });

    await conn.end();
  } catch(e) {
    console.error('Erro:', e.message);
    process.exit(1);
  }
}

showTableStructure();