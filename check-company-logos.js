const mysql = require('mysql2/promise');

async function checkCompanyLogos() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'admin',
      database: 'sis_manutencao'
    });
    
    console.log('✅ Conectado ao banco');
    
    // Verificar se tabela company_logos existe
    const [tables] = await connection.execute(`
      SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = 'sis_manutencao' AND TABLE_NAME = 'company_logos'
    `);
    
    if (tables.length > 0) {
      console.log('✅ Tabela company_logos existe');
      
      // Verificar estrutura
      const [structure] = await connection.execute('DESCRIBE company_logos');
      console.log('\n📋 Estrutura atual:');
      structure.forEach(col => {
        console.log(`  ${col.Field} (${col.Type}) - ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}`);
      });
      
      // Verificar dados
      const [count] = await connection.execute('SELECT COUNT(*) as total FROM company_logos');
      console.log(`\n📊 Total de logos: ${count[0].total}`);
      
    } else {
      console.log('❌ Tabela company_logos NÃO existe');
    }
    
    await connection.end();
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

checkCompanyLogos();