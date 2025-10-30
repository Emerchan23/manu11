import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 [EQUIPMENT API] Iniciando busca de equipamentos...');
    
    const queryStr = `
      SELECT 
        e.id,
        e.name,
        e.patrimonio_number,
        e.patrimony,
        e.code,
        e.model,
        e.serial_number,
        e.manufacturer,
        e.sector_id,
        e.category_id,
        e.subsector_id,
        e.acquisition_date,
        e.maintenance_frequency_days,
        e.last_maintenance,
        e.next_maintenance,
        e.warranty_expiry,
        e.status,
        e.observations,
        e.created_at,
        e.updated_at,
        e.location,
        e.is_active,
        e.voltage,
        s.name as sector_name,
        c.name as category_name,
        sub.name as subsector_name
      FROM equipment e
      LEFT JOIN sectors s ON e.sector_id = s.id
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN subsectors sub ON e.subsector_id = sub.id
      WHERE e.is_active = 1
      ORDER BY e.created_at DESC
    `;
    
    console.log('🔍 [EQUIPMENT API] Executando query...');
    const rows = await query(queryStr, []);
    console.log('📊 [EQUIPMENT API] Equipamentos encontrados:', rows.length);
    
    // Transformar os dados para o formato esperado pelo frontend
    const transformedData = rows.map(equipment => ({
      id: equipment.id,
      name: equipment.name,
      patrimonio_number: equipment.patrimonio_number || equipment.patrimony || equipment.code,
      model: equipment.model,
      serial_number: equipment.serial_number,
      manufacturer: equipment.manufacturer,
      sector_id: equipment.sector_id,
      category_id: equipment.category_id,
      subsector_id: equipment.subsector_id,
      installation_date: equipment.acquisition_date,
      maintenance_frequency_days: equipment.maintenance_frequency_days,
      last_maintenance: equipment.last_maintenance,
      next_maintenance: equipment.next_maintenance,
      warranty_expiry: equipment.warranty_expiry,
      status: equipment.status,
      observations: equipment.observations,
      created_at: equipment.created_at,
      updated_at: equipment.updated_at,
      location: equipment.location,
      is_active: equipment.is_active,
      voltage: equipment.voltage,
      sector_name: equipment.sector_name,
      category_name: equipment.category_name,
      subsector_name: equipment.subsector_name
    }));
    
    console.log('✅ [EQUIPMENT API] Dados transformados com sucesso');
    
    return NextResponse.json({
      success: true,
      data: transformedData,
      total: transformedData.length
    });
    
  } catch (error) {
    console.error('❌ [EQUIPMENT API] Erro ao buscar equipamentos:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno do servidor', error: error.message },
      { status: 500 }
    );
  }
}

// POST - Criar equipamento
export async function POST(request: NextRequest) {
  try {
    console.log('🔄 [EQUIPMENT API] POST - Iniciando criação de equipamento...');
    
    const body = await request.json();
    console.log('📊 [EQUIPMENT API] Dados recebidos:', body);
    
    // Validar dados obrigatórios
    const { 
      name, 
      model, 
      serial_number, 
      manufacturer, 
      sector_id, 
      category_id,
      patrimonio_number,
      voltage,
      observations,
      maintenance_frequency_days,
      location
    } = body;
    
    if (!name || !model || !serial_number || !manufacturer || !sector_id) {
      console.log('❌ [EQUIPMENT API] Dados obrigatórios faltando');
      return NextResponse.json({
        success: false,
        message: 'Dados obrigatórios: name, model, serial_number, manufacturer, sector_id'
      }, { status: 400 });
    }
    
    // Inserir no banco de dados
    console.log('💾 [EQUIPMENT API] Inserindo no banco...');
    const result = await query(`
      INSERT INTO equipment (
        name, model, serial_number, manufacturer, 
        sector_id, category_id, patrimonio_number, voltage,
        observations, maintenance_frequency_days, location,
        status, is_active, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Ativo', 1, NOW(), NOW())
    `, [
      name, 
      model, 
      serial_number, 
      manufacturer, 
      sector_id, 
      category_id || null,
      patrimonio_number || null,
      voltage || null,
      observations || null,
      maintenance_frequency_days || 30,
      location || null
    ]);
    
    console.log('✅ [EQUIPMENT API] Equipamento criado com ID:', result.insertId);
    
    return NextResponse.json({
      success: true,
      message: 'Equipamento criado com sucesso',
      data: { 
        id: result.insertId, 
        ...body,
        status: 'Ativo',
        is_active: 1
      }
    }, { status: 201 });

  } catch (error) {
    console.error('❌ [EQUIPMENT API] Erro ao criar equipamento:', error);
    
    // Tratar erros específicos do banco
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({
        success: false,
        message: 'Equipamento já existe (número de série ou patrimônio duplicado)'
      }, { status: 409 });
    }
    
    return NextResponse.json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    }, { status: 500 });
  }
}