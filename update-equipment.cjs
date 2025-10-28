const mysql = require('mysql2/promise');

async function updateEquipmentData() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'hospital_maintenance',
      port: 3306
    });

    console.log('=== ATUALIZANDO DADOS DO EQUIPAMENTO ===');
    
    // Atualizar campos vazios com dados de exemplo
    const updateQuery = `
      UPDATE equipment 
      SET 
        voltage = '220V',
        maintenance_frequency_days = 90,
        acquisition_date = '2023-01-15'
      WHERE id = 30 AND (voltage IS NULL OR maintenance_frequency_days IS NULL OR acquisition_date IS NULL)
    `;
    
    const [result] = await connection.execute(updateQuery);
    console.log('Linhas afetadas:', result.affectedRows);
    
    // Verificar os dados atualizados
    const [rows] = await connection.execute('SELECT * FROM equipment WHERE id = 30');
    if (rows.length > 0) {
      const equipment = rows[0];
      console.log('\n=== DADOS ATUALIZADOS ===');
      console.log('Voltagem:', equipment.voltage);
      console.log('Frequência Manutenção:', equipment.maintenance_frequency_days);
      console.log('Data Aquisição:', equipment.acquisition_date);
    }
    
    await connection.end();
    console.log('\n✅ Dados atualizados com sucesso!');
  } catch (error) {
    console.error('Erro:', error.message);
  }
}

updateEquipmentData();