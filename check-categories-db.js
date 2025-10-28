const mysql = require('mysql2/promise');

async function checkDatabase() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'hospital_maintenance'
    });
    
    console.log('✅ Conexão com banco estabelecida');
    
    // Verificar se a tabela categories existe
    const [tables] = await connection.execute('SHOW TABLES LIKE "categories"');
    console.log('Tabelas encontradas:', tables);
    
    if (tables.length > 0) {
      // Verificar estrutura da tabela
      const [structure] = await connection.execute('DESCRIBE categories');
      console.log('Estrutura da tabela categories:');
      console.table(structure);
      
      // Verificar dados na tabela
      const [data] = await connection.execute('SELECT COUNT(*) as total FROM categories');
      console.log('Total de registros na tabela categories:', data[0].total);
      
      // Mostrar alguns registros se existirem
      if (data[0].total > 0) {
        const [records] = await connection.execute('SELECT * FROM categories LIMIT 5');
        console.log('Primeiros registros:');
        console.table(records);
      }
    } else {
      console.log('❌ Tabela categories não existe!');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    if (connection) await connection.end();
  }
}

checkDatabase();