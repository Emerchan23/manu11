import { NextRequest, NextResponse } from 'next/server';
import { query } from '../../../lib/database.js';

// GET - Listar equipamentos
export async function GET() {
  try {
    console.log('🔍 [EQUIPMENT API] Iniciando busca de equipamentos...');
    
    const queryStr = `
      SELECT 
        e.id,
        e.name,
        e.code,
        e.patrimonio_number,
        e.patrimony,
        e.description,
        e.manufacturer as brand,
        e.model,
        e.serial_number,
        e.sector_id,
        e.category_id,
        e.subsector_id,
        e.location,
        e.acquisition_date,
        e.warranty_expiry,
        e.next_preventive_maintenance as next_maintenance,
        e.maintenance_frequency_days,
        e.voltage,
        e.observations,
        e.is_active,
        e.created_at,
        e.updated_at,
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

    const equipments = await query(queryStr);
    
    console.log('✅ [EQUIPMENT API] Equipamentos encontrados:', equipments.length);
    
    // Log detalhado dos primeiros equipamentos para debug
    if (equipments.length > 0) {
      console.log('🔍 [DEBUG] Primeiros 3 equipamentos:');
      equipments.slice(0, 3).forEach((eq, index) => {
        console.log(`  ${index + 1}. ID: ${eq.id}, Nome: ${eq.name}`);
        console.log(`     patrimonio_number: "${eq.patrimonio_number}"`);
        console.log(`     patrimony: "${eq.patrimony}"`);
        console.log(`     serial_number: "${eq.serial_number}"`);
        console.log(`     code: "${eq.code}"`);
        console.log('     ---');
      });
    }
    
    return NextResponse.json({
      success: true,
      data: equipments,
      total: equipments.length
    });

  } catch (error) {
    console.error('❌ [EQUIPMENT API] Erro ao buscar equipamentos:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Erro ao buscar equipamentos',
        error: error.message 
      },
      { status: 500 }
    );
  }
}

// POST - Criar equipamento
export async function POST(request: NextRequest) {
  try {
    console.log('🔄 [EQUIPMENT API] POST - Iniciando criação de equipamento...');
    
    // Ler o body da requisição usando ReadableStream para evitar problemas
    let body;
    try {
      const reader = request.body?.getReader();
      if (reader) {
        const chunks = [];
        let done = false;
        
        while (!done) {
          const { value, done: readerDone } = await reader.read();
          done = readerDone;
          if (value) {
            chunks.push(value);
          }
        }
        
        if (chunks.length > 0) {
          const bodyText = new TextDecoder().decode(
            new Uint8Array(chunks.reduce((acc, chunk) => [...acc, ...chunk], []))
          );
          
          if (bodyText.trim()) {
            body = JSON.parse(bodyText);
            console.log('✅ [EQUIPMENT API] Body parseado via ReadableStream:', body);
          } else {
            throw new Error('Body vazio');
          }
        } else {
          throw new Error('Nenhum dado recebido');
        }
      } else {
        throw new Error('Request body não disponível');
      }
    } catch (parseError) {
      console.error('❌ [EQUIPMENT API] Erro ao parsear body:', parseError);
      return NextResponse.json(
        { success: false, message: 'Erro ao parsear dados da requisição', error: parseError.message },
        { status: 400 }
      );
    }
    
    // Validação básica
    if (!body.name) {
      console.log('❌ [EQUIPMENT API] Nome é obrigatório');
      return NextResponse.json(
        { success: false, message: 'Nome é obrigatório' },
        { status: 400 }
      );
    }

    console.log('🔍 [EQUIPMENT API] Preparando dados para inserção...');
    
    // Usar patrimonio_number se disponível, senão usar patrimony_number (compatibilidade)
    const patrimonioValue = body.patrimonio_number || body.patrimony_number;
    
    console.log('🔍 [EQUIPMENT API] Valores de patrimônio:');
    console.log('  - patrimonio_number:', body.patrimonio_number);
    console.log('  - patrimony_number:', body.patrimony_number);
    console.log('  - patrimonioValue final:', patrimonioValue);

    // Preparar dados para inserção
    const insertData = [
      body.name,
      patrimonioValue || null, // patrimony
      patrimonioValue || null, // patrimonio_number
      patrimonioValue || null, // code (usando mesmo valor)
      body.model || null,
      body.brand || body.manufacturer || null, // manufacturer
      body.serial_number || null,
      body.category_id || null,
      body.sector_id || null,
      body.subsector_id || null,
      body.location || null,
      body.status || 'ativo',
      body.installation_date || null, // acquisition_date
      body.warranty_expiry || null,
      body.last_maintenance || null,
      body.next_maintenance || null,
      body.observations || null,
      1, // is_active = true
      body.maintenance_frequency_days || null
    ];
    
    console.log('📊 [EQUIPMENT API] Dados preparados:', insertData);

    // Inserir equipamento na tabela
    const insertQuery = `
      INSERT INTO equipment (
        name, patrimony, patrimonio_number, code, model, manufacturer, 
        serial_number, category_id, sector_id, subsector_id, location, 
        status, acquisition_date, warranty_expiry, last_maintenance, 
        next_maintenance, observations, is_active, maintenance_frequency_days
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    console.log('🔍 [EQUIPMENT API] Executando query de inserção...');
    const result = await query(insertQuery, insertData);
    
    console.log('✅ [EQUIPMENT API] Query executada com sucesso:', result);
    console.log('✅ [EQUIPMENT API] Equipamento criado com ID:', result.insertId);

    return NextResponse.json({
      success: true,
      message: 'Equipamento criado com sucesso',
      id: result.insertId
    }, { status: 201 });

  } catch (error) {
    console.error('❌ [EQUIPMENT API] Erro ao criar equipamento:', error);
    console.error('❌ [EQUIPMENT API] Stack trace:', error.stack);
    console.error('❌ [EQUIPMENT API] Tipo do erro:', typeof error);
    console.error('❌ [EQUIPMENT API] Propriedades do erro:', Object.keys(error));
    
    // Verificar se é erro de patrimônio duplicado
    if (error.code === 'ER_DUP_ENTRY' || error.errno === 1062) {
      if (error.message.includes('patrimonio') || error.message.includes('patrimony')) {
        return NextResponse.json({
          success: false,
          message: 'Número de patrimônio já cadastrado no sistema'
        }, { status: 409 });
      }
      return NextResponse.json({
        success: false,
        message: 'Dados duplicados. Verifique se o equipamento já não está cadastrado.'
      }, { status: 409 });
    }
    
    // Verificar se é erro de campo muito longo
    if (error.code === 'ER_DATA_TOO_LONG' || error.errno === 1406) {
      return NextResponse.json({
        success: false,
        message: 'Um ou mais campos excedem o tamanho máximo permitido'
      }, { status: 400 });
    }
    
    // Verificar se é erro de campo obrigatório
    if (error.code === 'ER_BAD_NULL_ERROR' || error.errno === 1048) {
      return NextResponse.json({
        success: false,
        message: 'Campo obrigatório não foi preenchido'
      }, { status: 400 });
    }
    
    // Verificar se é erro de conexão com banco
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT') {
      return NextResponse.json({
        success: false,
        message: 'Erro de conexão com o banco de dados. Tente novamente em alguns instantes.'
      }, { status: 503 });
    }
    
    // Verificar se é erro de chave estrangeira (setor/categoria inexistente)
    if (error.code === 'ER_NO_REFERENCED_ROW_2' || error.errno === 1452) {
      return NextResponse.json({
        success: false,
        message: 'Setor, categoria ou subsetor selecionado não existe'
      }, { status: 400 });
    }
    
    return NextResponse.json(
      { 
        success: false, 
        message: 'Erro interno do servidor ao criar equipamento', 
        error: error.message,
        errorType: typeof error,
        errorName: error.name
      },
      { status: 500 }
    );
  }
}