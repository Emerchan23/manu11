import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database.js'

export async function GET(request: NextRequest) {
  console.log('🔥 [TEST-CUSTOS] API de teste iniciada!');
  
  try {
    console.log('🔥 [TEST-CUSTOS] Testando consulta de custos...');
    
    // Consulta exata que funciona no script direto
    const costAnalysisQuery = `
      SELECT 
        s.name as sector_name,
        COALESCE(SUM(COALESCE(so.cost, so.actual_cost, so.estimated_cost, 0)), 0) as total_estimated_cost,
        COUNT(so.id) as total_service_orders,
        COUNT(DISTINCT e.id) as total_equipments
      FROM sectors s
      LEFT JOIN equipment e ON e.sector_id = s.id AND e.is_active = 1
      LEFT JOIN service_orders so ON so.equipment_id = e.id
      WHERE s.active = 1
      GROUP BY s.id, s.name
      HAVING total_equipments > 0
      ORDER BY total_estimated_cost DESC
      LIMIT 10
    `;
    
    console.log('🔥 [TEST-CUSTOS] Executando consulta...');
    const results = await query(costAnalysisQuery);
    console.log('🔥 [TEST-CUSTOS] Resultados:', JSON.stringify(results, null, 2));
    
    return NextResponse.json({
      message: 'Teste de custos por setor',
      query: costAnalysisQuery,
      results: results,
      count: results.length
    });
    
  } catch (error) {
    console.error('🔥 [TEST-CUSTOS] Erro:', error);
    return NextResponse.json({ 
      error: 'Erro no teste',
      message: error.message 
    }, { status: 500 });
  }
}