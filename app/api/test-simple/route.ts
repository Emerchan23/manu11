import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('🔄 [TEST API] Iniciando teste simples...');
    
    return NextResponse.json({
      success: true,
      message: 'API funcionando',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ [TEST API] Erro:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno', error: error.message },
      { status: 500 }
    );
  }
}