import { NextRequest, NextResponse } from 'next/server'
import mysql from 'mysql2/promise'

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root_password',
  database: process.env.DB_NAME || 'hospital_maintenance',
  port: parseInt(process.env.DB_PORT || '3307'),
  charset: 'utf8mb4',
  timezone: '+00:00',
  connectTimeout: 10000,
  acquireTimeout: 10000,
  timeout: 10000,
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { name, isElectrical, description } = await request.json()
    
    if (!name) {
      return NextResponse.json(
        { error: 'Nome da categoria é obrigatório' },
        { status: 400 }
      )
    }
    
    const connection = await mysql.createConnection(dbConfig)
    
    const [result] = await connection.execute(
      'UPDATE categories SET name = ?, is_electrical = ?, description = ? WHERE id = ?',
      [name, isElectrical || false, description || null, id]
    )
    
    await connection.end()
    
    if ((result as any).affectedRows === 0) {
      return NextResponse.json(
        { error: 'Categoria não encontrada' },
        { status: 404 }
      )
    }
    
    const updatedCategory = {
      id,
      name,
      isElectrical: isElectrical || false,
      description: description || null
    }
    
    console.log('✅ Categoria atualizada:', updatedCategory)
    return NextResponse.json(updatedCategory)
    
  } catch (error) {
    console.error('❌ Erro ao atualizar categoria:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    
    const connection = await mysql.createConnection(dbConfig)
    
    const [result] = await connection.execute('DELETE FROM categories WHERE id = ?', [id])
    
    await connection.end()
    
    if ((result as any).affectedRows === 0) {
      return NextResponse.json(
        { error: 'Categoria não encontrada' },
        { status: 404 }
      )
    }
    
    console.log('✅ Categoria excluída:', id)
    return NextResponse.json({ success: true })
    
  } catch (error) {
    console.error('❌ Erro ao excluir categoria:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}