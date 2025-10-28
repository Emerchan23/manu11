import { NextRequest, NextResponse } from 'next/server'
import mysql from 'mysql2/promise'

// Database connection configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root_password',
  database: process.env.DB_NAME || 'hospital_maintenance',
  port: parseInt(process.env.DB_PORT || '3307'),
  charset: 'utf8mb4',
  timezone: '+00:00',
  connectTimeout: 10000
}

export async function GET(request: Request) {
  try {
    console.log('🔍 [API] Buscando categorias...')
    
    const connection = await mysql.createConnection(dbConfig)
    
    const [categories] = await connection.execute(
      'SELECT id, name, is_electrical as isElectrical, description FROM categories ORDER BY name'
    )
    
    await connection.end()
    
    console.log('✅ [API] Categorias encontradas:', (categories as any[]).length)
    console.log('📊 [API] Dados das categorias:', categories)
    
    return NextResponse.json(categories)
  } catch (error) {
    console.error('❌ [API] Erro ao buscar categorias:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, isElectrical, description } = await request.json()
    
    if (!name) {
      return NextResponse.json(
        { error: 'Nome da categoria é obrigatório' },
        { status: 400 }
      )
    }
    
    const connection = await mysql.createConnection(dbConfig)
    
    const [result] = await connection.execute(
      'INSERT INTO categories (name, is_electrical, description) VALUES (?, ?, ?)',
      [name, isElectrical || false, description || null]
    )
    
    await connection.end()
    
    const newCategory = {
      id: (result as any).insertId.toString(),
      name,
      isElectrical: isElectrical || false,
      description: description || null
    }
    
    console.log('✅ Categoria criada:', newCategory)
    return NextResponse.json(newCategory, { status: 201 })
    
  } catch (error) {
    console.error('❌ Erro ao criar categoria:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// PUT e DELETE foram movidos para /api/categories/[id]/route.ts
// para seguir as convenções do Next.js App Router