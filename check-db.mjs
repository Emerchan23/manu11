import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function checkDatabase() {
  try {
    // Configuração do banco de dados - forçar 127.0.0.1
    const dbConfig = {
      host: '127.0.0.1', // Forçar localhost IP
      port: process.env.DB_PORT || 3307,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'hospital_maintenance',
      charset: 'utf8mb4',
      timezone: '-03:00'
    };

    console.log('🔍 Conectando ao banco de dados...');
    console.log(`Host: ${dbConfig.host}:${dbConfig.port}`);
    console.log(`User: ${dbConfig.user}`);
    console.log(`Database: ${dbConfig.database}`);
    
    const connection = await mysql.createConnection(dbConfig);
    
    // Verificar se a tabela equipment existe e tem dados
    console.log('\n📋 VERIFICANDO TABELA EQUIPMENT:');
    console.log('===============================');
    
    try {
      const [equipmentCount] = await connection.execute('SELECT COUNT(*) as total FROM equipment');
      console.log(`📊 Total de equipamentos: ${equipmentCount[0].total}`);
      
      if (equipmentCount[0].total > 0) {
        // Mostrar alguns exemplos
        console.log('\n🔍 PRIMEIROS 10 EQUIPAMENTOS:');
        const [equipment] = await connection.execute(`
          SELECT id, name, patrimonio_number, serial_number, model, manufacturer 
          FROM equipment 
          LIMIT 10
        `);
        
        equipment.forEach((eq, index) => {
          console.log(`${index + 1}. ${eq.name} (Patrimônio: ${eq.patrimonio_number || 'N/A'})`);
          console.log(`   Série: ${eq.serial_number || 'N/A'}, Modelo: ${eq.model || 'N/A'}`);
        });
        
        // Testar busca por "25"
        console.log('\n🔍 TESTANDO BUSCA POR "25":');
        const [searchResults] = await connection.execute(`
          SELECT id, name, patrimonio_number, serial_number, model, manufacturer 
          FROM equipment 
          WHERE name LIKE '%25%' 
             OR patrimonio_number LIKE '%25%' 
             OR serial_number LIKE '%25%' 
             OR model LIKE '%25%' 
             OR manufacturer LIKE '%25%'
          LIMIT 10
        `);
        
        console.log(`📊 Resultados encontrados para "25": ${searchResults.length}`);
        searchResults.forEach((eq, index) => {
          console.log(`${index + 1}. ${eq.name} (Patrimônio: ${eq.patrimonio_number || 'N/A'})`);
        });
        
      } else {
        console.log('❌ Nenhum equipamento encontrado na tabela');
      }
      
    } catch (error) {
      console.log(`❌ Erro ao acessar tabela equipment: ${error.message}`);
    }
    
    await connection.end();
    console.log('\n✅ Verificação concluída!');
    
  } catch (error) {
    console.error('❌ Erro ao conectar ao banco:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n💡 DICA: Problema de autenticação no banco de dados');
      console.log('Verifique as credenciais no arquivo .env');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 DICA: Banco de dados não está rodando');
      console.log('Verifique se o Docker está ativo: docker ps');
    }
  }
}

checkDatabase();