import mysql from 'mysql2/promise';
import 'dotenv/config';

async function checkMaintenanceSchedulesStructure() {
    let connection;
    
    try {
        console.log('🔍 Verificando estrutura da tabela maintenance_schedules...');
        
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'root_password',
            database: process.env.DB_NAME || 'hospital_maintenance',
            port: process.env.DB_PORT || 3307
        });

        // Verificar estrutura da tabela
        console.log('\n📋 ESTRUTURA DA TABELA maintenance_schedules:');
        const [structure] = await connection.execute('DESCRIBE maintenance_schedules');
        
        structure.forEach(col => {
            console.log(`  ${col.Field}: ${col.Type} ${col.Null === 'NO' ? '(NOT NULL)' : '(NULL)'} ${col.Key ? `[${col.Key}]` : ''} ${col.Default !== null ? `DEFAULT: ${col.Default}` : ''}`);
        });

        // Verificar especificamente a coluna maintenance_type
        console.log('\n🔧 DETALHES DA COLUNA maintenance_type:');
        const [maintenanceTypeCol] = await connection.execute(`
            SELECT COLUMN_NAME, DATA_TYPE, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT, COLUMN_COMMENT
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'maintenance_schedules' AND COLUMN_NAME = 'maintenance_type'
        `, [process.env.DB_NAME || 'hospital_maintenance']);

        if (maintenanceTypeCol.length > 0) {
            const col = maintenanceTypeCol[0];
            console.log(`  Nome: ${col.COLUMN_NAME}`);
            console.log(`  Tipo: ${col.DATA_TYPE}`);
            console.log(`  Definição: ${col.COLUMN_TYPE}`);
            console.log(`  Permite NULL: ${col.IS_NULLABLE}`);
            console.log(`  Valor padrão: ${col.COLUMN_DEFAULT}`);
            console.log(`  Comentário: ${col.COLUMN_COMMENT || 'Nenhum'}`);
        } else {
            console.log('  ❌ Coluna maintenance_type NÃO ENCONTRADA!');
        }

        // Verificar alguns registros existentes
        console.log('\n📊 AMOSTRA DE DADOS (últimos 5 registros):');
        const [sampleData] = await connection.execute(`
            SELECT id, equipment_id, maintenance_type, description, scheduled_date, status, created_at
            FROM maintenance_schedules 
            ORDER BY id DESC 
            LIMIT 5
        `);

        if (sampleData.length > 0) {
            sampleData.forEach(row => {
                console.log(`  ID: ${row.id} | Equipamento: ${row.equipment_id} | Tipo: "${row.maintenance_type}" | Status: ${row.status}`);
            });
        } else {
            console.log('  Nenhum registro encontrado na tabela.');
        }

        console.log('\n✅ Verificação concluída!');

    } catch (error) {
        console.error('❌ Erro:', error.message);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

checkMaintenanceSchedulesStructure();