import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database.js'

export async function GET(request: NextRequest) {
  console.log('🚨 [DEBUG-CUSTOS] Nova API de debug iniciada!');
  
  try {
    // Consulta simples para testar
    const testQuery = `
      SELECT 
        s.name as sector_name,
        COALESCE(SUM(COALESCE(so.cost, so.actual_cost, so.estimated_cost, 0)), 0) as total_estimated_cost
      FROM sectors s
      LEFT JOIN equipment e ON e.sector_id = s.id AND e.is_active = 1
      LEFT JOIN service_orders so ON so.equipment_id = e.id
      WHERE s.active = 1
      GROUP BY s.id, s.name
      ORDER BY total_estimated_cost DESC
    `;
    
    console.log('🚨 [DEBUG-CUSTOS] Executando consulta...');
    const results = await query(testQuery);
    console.log('🚨 [DEBUG-CUSTOS] Resultados:', results);
    
    return NextResponse.json({
      message: 'Debug de custos por setor',
      results: results,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('🚨 [DEBUG-CUSTOS] Erro:', error);
    return NextResponse.json({ 
      error: 'Erro no debug',
      message: error.message 
    }, { status: 500 });
  }
}