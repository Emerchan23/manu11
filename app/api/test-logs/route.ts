import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/database.js'

export async function GET(request: NextRequest) {
  console.log('🔥 [TEST-LOGS] Esta mensagem deve aparecer no console!');
  
  try {
    console.log('🔥 [TEST-LOGS] Testando consulta SQL...');
    
    const result = await query('SELECT COUNT(*) as count FROM sectors WHERE active = 1');
    console.log('🔥 [TEST-LOGS] Resultado da consulta:', result);
    
    return NextResponse.json({
      message: 'Teste de logs',
      result: result
    });
    
  } catch (error) {
    console.error('🔥 [TEST-LOGS] Erro:', error);
    return NextResponse.json({ error: 'Erro no teste' }, { status: 500 });
  }
}