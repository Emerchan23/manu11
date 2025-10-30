import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('🔄 [EQUIPMENT TEST API] Teste iniciado...');
    
    return NextResponse.json({
      success: true,
      message: 'API de teste de equipamentos funcionando',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ [EQUIPMENT TEST API] Erro:', error);
    return NextResponse.json(
      { success: false, message: 'Erro interno do servidor', error: error.message },
      { status: 500 }
    );
  }
}