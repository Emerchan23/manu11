import mysql from 'mysql2/promise';

async function checkScheduledDate() {
  let connection;
  try {
    console.log('🔍 Verificando como as datas estão sendo salvas no banco...');
    
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'hospital_maintenance'
    });
    
    console.log('✅ Conectado ao banco de dados!');
    
    // Verificar estrutura do campo scheduled_date
    console.log('\n📋 Estrutura do campo scheduled_date:');
    const [structure] = await connection.execute(`
      SELECT COLUMN_NAME, DATA_TYPE, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'hospital_maintenance' 
      AND TABLE_NAME = 'maintenance_schedules' 
      AND COLUMN_NAME = 'scheduled_date'
    `);
    
    if (structure.length > 0) {
      console.log(`   Campo: ${structure[0].COLUMN_NAME}`);
      console.log(`   Tipo: ${structure[0].DATA_TYPE}`);
      console.log(`   Tipo completo: ${structure[0].COLUMN_TYPE}`);
      console.log(`   Permite NULL: ${structure[0].IS_NULLABLE}`);
      console.log(`   Valor padrão: ${structure[0].COLUMN_DEFAULT}`);
    } else {
      console.log('❌ Campo scheduled_date não encontrado!');
      return;
    }
    
    // Verificar dados existentes
    console.log('\n📊 Dados existentes na tabela maintenance_schedules:');
    const [schedules] = await connection.execute(`
      SELECT 
        id, 
        scheduled_date,
        DATE(scheduled_date) as data_apenas,
        TIME(scheduled_date) as hora_apenas,
        YEAR(scheduled_date) as ano,
        MONTH(scheduled_date) as mes,
        DAY(scheduled_date) as dia,
        HOUR(scheduled_date) as hora,
        MINUTE(scheduled_date) as minuto,
        status,
        description
      FROM maintenance_schedules 
      ORDER BY scheduled_date DESC
      LIMIT 5
    `);
    
    if (schedules.length > 0) {
      console.log(`   Total de agendamentos: ${schedules.length}`);
      schedules.forEach((schedule, index) => {
        console.log(`\n   Agendamento ${index + 1} (ID: ${schedule.id}):`);
        console.log(`     scheduled_date completo: ${schedule.scheduled_date}`);
        console.log(`     Data apenas: ${schedule.data_apenas}`);
        console.log(`     Hora apenas: ${schedule.hora_apenas}`);
        console.log(`     Ano: ${schedule.ano}, Mês: ${schedule.mes}, Dia: ${schedule.dia}`);
        console.log(`     Hora: ${schedule.hora}, Minuto: ${schedule.minuto}`);
        console.log(`     Status: ${schedule.status}`);
        console.log(`     Descrição: ${schedule.description}`);
      });
    } else {
      console.log('   Nenhum agendamento encontrado na tabela.');
    }
    
    // Verificar se há agendamentos com horário diferente de 00:00
    console.log('\n🕐 Verificando agendamentos com horário específico:');
    const [withTime] = await connection.execute(`
      SELECT 
        id, 
        scheduled_date,
        TIME(scheduled_date) as hora
      FROM maintenance_schedules 
      WHERE TIME(scheduled_date) != '00:00:00'
      LIMIT 10
    `);
    
    if (withTime.length > 0) {
      console.log(`   Encontrados ${withTime.length} agendamentos com horário específico:`);
      withTime.forEach(schedule => {
        console.log(`     ID: ${schedule.id}, Data: ${schedule.scheduled_date}, Hora: ${schedule.hora}`);
      });
    } else {
      console.log('   ⚠️ Todos os agendamentos têm horário 00:00:00 (meia-noite)');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Conexão fechada.');
    }
  }
}

checkScheduledDate();