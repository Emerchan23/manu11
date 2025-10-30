import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/database';

export async function GET() {
  try {
    console.log('🔄 [EQUIPMENT SIMPLE API] Iniciando busca simples...');
    
    const sql = `SELECT id, name, code, patrimonio_number FROM equipment WHERE is_active = 1 LIMIT 10`;
    
    console.log('🔍 [EQUIPMENT SIMPLE API] Executando query:', sql);
    const equipments = await query(sql);
    
    console.log('✅ [EQUIPMENT SIMPLE API] Equipamentos encontrados:', equipments.length);
    console.log('📊 [EQUIPMENT SIMPLE API] Dados:', equipments);
    
    return NextResponse.json({
      success: true,
      data: equipments,
      total: equipments.length
    });
    
  } catch (error) {
    console.error('❌ [EQUIPMENT SIMPLE API] Erro:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno', error: error.message },
      { status: 500 }
    );
  }
}