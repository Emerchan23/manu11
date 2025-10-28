import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root_password',
  database: process.env.DB_NAME || 'hospital_maintenance',
  port: parseInt(process.env.DB_PORT || '3307'),
  charset: 'utf8mb4'
};

async function checkMaintenanceTypeEnum() {
  let connection;
  
  try {
    console.log('🔌 Conectando ao banco de dados...');
    connection = await mysql.createConnection(dbConfig);
    
    // Verificar estrutura da tabela maintenance_schedules
    console.log('\n📋 ESTRUTURA DA TABELA maintenance_schedules:');
    const [tableStructure] = await connection.execute('DESCRIBE maintenance_schedules');
    
    const maintenanceTypeField = tableStructure.find(field => field.Field === 'maintenance_type');
    if (maintenanceTypeField) {
      console.log('🔧 Campo maintenance_type encontrado:');
      console.log('  - Tipo:', maintenanceTypeField.Type);
      console.log('  - Null:', maintenanceTypeField.Null);
      console.log('  - Default:', maintenanceTypeField.Default);
      console.log('  - Extra:', maintenanceTypeField.Extra);
    } else {
      console.log('❌ Campo maintenance_type NÃO encontrado!');
    }
    
    // Verificar valores ENUM permitidos
    console.log('\n🔍 VALORES ENUM PERMITIDOS:');
    const [enumValues] = await connection.execute(`
      SELECT COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? 
      AND TABLE_NAME = 'maintenance_schedules' 
      AND COLUMN_NAME = 'maintenance_type'
    `, [dbConfig.database]);
    
    if (enumValues.length > 0) {
      console.log('📝 Definição ENUM:', enumValues[0].COLUMN_TYPE);
      
      // Extrair valores do ENUM
      const enumString = enumValues[0].COLUMN_TYPE;
      const matches = enumString.match(/enum\(([^)]+)\)/i);
      if (matches) {
        const values = matches[1].split(',').map(v => v.replace(/'/g, '').trim());
        console.log('✅ Valores permitidos:', values);
      }
    }
    
    // Verificar dados atuais na tabela
    console.log('\n📊 DADOS ATUAIS NA TABELA:');
    const [currentData] = await connection.execute(`
      SELECT DISTINCT maintenance_type, COUNT(*) as count 
      FROM maintenance_schedules 
      GROUP BY maintenance_type
    `);
    
    console.log('🔢 Valores únicos encontrados:');
    currentData.forEach(row => {
      console.log(`  - "${row.maintenance_type}": ${row.count} registros`);
    });
    
    // Verificar tabela maintenance_types
    console.log('\n🏷️ TABELA maintenance_types:');
    const [maintenanceTypes] = await connection.execute(`
      SELECT id, name, category 
      FROM maintenance_types 
      ORDER BY id
    `);
    
    console.log('📋 Tipos de manutenção cadastrados:');
    maintenanceTypes.forEach(type => {
      console.log(`  - ID: ${type.id}, Nome: "${type.name}", Categoria: "${type.category}"`);
    });
    
    // Testar mapeamento
    console.log('\n🔄 TESTE DE MAPEAMENTO ID -> ENUM:');
    const testId = '6'; // ID que está sendo usado no teste
    const [typeResult] = await connection.execute(
      'SELECT category FROM maintenance_types WHERE id = ?',
      [testId]
    );
    
    if (typeResult.length > 0) {
      const category = typeResult[0].category;
      console.log(`✅ ID ${testId} -> Categoria: "${category}"`);
      
      // Mapear categoria para valor ENUM
      const categoryToEnumMap = {
        'PREVENTIVA': 'PREVENTIVA',
        'CORRETIVA': 'CORRETIVA', 
        'PREDITIVA': 'PREDITIVA',
        'EMERGENCIAL': 'CORRETIVA',
        'preventiva': 'PREVENTIVA',
        'corretiva': 'CORRETIVA', 
        'preditiva': 'PREDITIVA',
        'emergencial': 'CORRETIVA',
        'calibracao': 'PREVENTIVA',
        'instalacao': 'PREVENTIVA',
        'desinstalacao': 'CORRETIVA',
        'consultoria': 'PREVENTIVA'
      };
      
      const mappedValue = categoryToEnumMap[category] || 'PREVENTIVA';
      console.log(`🎯 Valor ENUM mapeado: "${mappedValue}"`);
      
      // Verificar se o valor mapeado é válido
      const validValues = currentData.map(row => row.maintenance_type);
      const isValid = validValues.includes(mappedValue);
      console.log(`✅ Valor válido no ENUM: ${isValid}`);
      
      // Verificar se o valor mapeado está nos valores permitidos do ENUM
      if (enumValues.length > 0) {
        const enumString = enumValues[0].COLUMN_TYPE;
        const matches = enumString.match(/enum\(([^)]+)\)/i);
        if (matches) {
          const allowedValues = matches[1].split(',').map(v => v.replace(/'/g, '').trim());
          const isAllowed = allowedValues.includes(mappedValue);
          console.log(`🎯 Valor permitido no ENUM: ${isAllowed}`);
          
          if (!isAllowed) {
            console.log('❌ PROBLEMA IDENTIFICADO: Valor mapeado não está nos valores permitidos do ENUM!');
            console.log('🔧 Valores permitidos:', allowedValues);
            console.log('🔧 Valor tentando inserir:', mappedValue);
          }
        }
      }
      
    } else {
      console.log(`❌ ID ${testId} não encontrado na tabela maintenance_types`);
    }
    
    // Verificar agendamento específico 1302
    console.log('\n🎯 VERIFICAÇÃO DO AGENDAMENTO 1302:');
    const [schedule1302] = await connection.execute(
      'SELECT id, maintenance_type FROM maintenance_schedules WHERE id = ?',
      [1302]
    );
    
    if (schedule1302.length > 0) {
      console.log(`✅ Agendamento 1302 encontrado - maintenance_type atual: "${schedule1302[0].maintenance_type}"`);
    } else {
      console.log('❌ Agendamento 1302 não encontrado');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkMaintenanceTypeEnum();