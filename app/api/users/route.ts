import { NextRequest, NextResponse } from 'next/server'
import mysql from 'mysql2/promise'
import bcrypt from 'bcryptjs'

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

// GET - List all users
export async function GET(request: NextRequest) {
  let connection: mysql.Connection | null = null

  try {
    console.log('🔍 [USERS API] Buscando usuários...')

    connection = await mysql.createConnection(dbConfig)
    console.log('✅ [USERS API] Conectado ao MariaDB')

    const [users] = await connection.execute(`
      SELECT 
        u.id, 
        u.username, 
        u.full_name as name, 
        u.email, 
        u.role, 
        u.sector_id, 
        u.created_at, 
        u.is_active, 
        u.is_admin,
        s.name as sector_name
      FROM users u
      LEFT JOIN sectors s ON u.sector_id = s.id
      ORDER BY u.full_name
    `)

    // Transform data to frontend format
    const transformedUsers = (users as any[]).map(user => {
      // Map database role to frontend role
      let frontendRole = 'USUARIO' // default
      
      if (user.is_admin) {
        frontendRole = 'ADMIN'
      } else if (user.role) {
        // Normalize role values - convert database role to frontend role
        const roleUpper = user.role.toUpperCase()
        if (roleUpper === 'USER' || roleUpper === 'USUARIO') {
          frontendRole = 'USUARIO'
        } else if (roleUpper === 'ADMIN' || roleUpper === 'ADMINISTRADOR') {
          frontendRole = 'ADMIN'
        } else if (roleUpper === 'GESTOR') {
          frontendRole = 'GESTOR'
        } else if (roleUpper === 'TECNICO') {
          frontendRole = 'TECNICO'
        } else {
          frontendRole = 'USUARIO' // fallback for any unknown role
        }
      }

      return {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: frontendRole,
        sector_id: user.sector_id,
        sector_name: user.sector_name,
        created_at: user.created_at,
        is_active: user.is_active,
        is_admin: user.is_admin
      }
    })

    console.log(`✅ [USERS API] ${transformedUsers.length} usuários encontrados`)
    return NextResponse.json(transformedUsers)

  } catch (error) {
    console.error('❌ [USERS API] Erro ao buscar usuários:', error)
    
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  } finally {
    if (connection) {
      await connection.end()
      console.log('🔌 [USERS API] Conexão com MariaDB fechada')
    }
  }
}

// POST - Create new user
export async function POST(request: NextRequest) {
  let connection: mysql.Connection | null = null

  try {
    console.log('🔍 [USERS API] Criando novo usuário...')

    const body = await request.json()
    const { username, password, name, email, role, sector_id } = body
    
    if (!username || !password || !name) {
      return NextResponse.json(
        { error: "Username, senha e nome são obrigatórios" },
        { status: 400 }
      )
    }

    connection = await mysql.createConnection(dbConfig)
    console.log('✅ [USERS API] Conectado ao MariaDB')

    // Check if username already exists
    const [existingUser] = await connection.execute(
      "SELECT id FROM users WHERE username = ?", 
      [username]
    )
    if ((existingUser as any[]).length > 0) {
      return NextResponse.json(
        { error: "Username já está em uso" },
        { status: 400 }
      )
    }

    // Check if email already exists
    if (email) {
      const [existingEmail] = await connection.execute(
        "SELECT id FROM users WHERE email = ?", 
        [email]
      )
      if ((existingEmail as any[]).length > 0) {
        return NextResponse.json(
          { error: "Email já está em uso" },
          { status: 400 }
        )
      }
    }

    console.log('Criando usuário:', username, 'com senha:', password)
    const hashedPassword = await bcrypt.hash(password, 10)
    console.log('Hash gerado:', hashedPassword)
    
    // Determine if user is admin
    const isAdmin = role === 'ADMIN' ? 1 : 0
    
    // Map role to database values
    let dbRole = 'user' // default value
    if (role === 'ADMIN') dbRole = 'admin'
    else if (role === 'TECHNICIAN') dbRole = 'technician'
    else if (role === 'MANAGER') dbRole = 'manager'
    else if (role === 'USER' || role === 'USUARIO') dbRole = 'user'

    const [result] = await connection.execute(
      `INSERT INTO users (username, password_hash, full_name, email, role, is_admin, sector_id, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [username, hashedPassword, name, email || null, dbRole, isAdmin, sector_id || null, 1]
    )

    // Return user data in frontend format
    const newUser = {
      id: (result as any).insertId,
      username: username,
      name,
      email: email || null,
      role: role,
      isActive: true
    }

    console.log('✅ [USERS API] Usuário criado com sucesso:', newUser.id)
    return NextResponse.json(newUser, { status: 201 })

  } catch (error) {
    console.error('❌ [USERS API] Erro ao criar usuário:', error)
    
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  } finally {
    if (connection) {
      await connection.end()
      console.log('🔌 [USERS API] Conexão com MariaDB fechada')
    }
  }
}