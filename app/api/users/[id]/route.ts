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
  connectTimeout: 10000,
  acquireTimeout: 10000,
  timeout: 10000,
}

// PUT - Update user by ID (including activation/deactivation)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection: mysql.Connection | null = null

  try {
    const { id } = await params
    console.log('🔄 [USERS API] Atualizando usuário ID:', id)

    if (!id) {
      return NextResponse.json(
        { error: 'ID do usuário é obrigatório' },
        { status: 400 }
      )
    }

    const body = await request.json()
    console.log('📊 [USERS API] Body recebido:', body)

    connection = await mysql.createConnection(dbConfig)
    console.log('✅ [USERS API] Conectado ao MariaDB')

    // Check if user exists
    const [existingUser] = await connection.execute(
      'SELECT id, username, email FROM users WHERE id = ?',
      [id]
    )

    if ((existingUser as any[]).length === 0) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      )
    }

    const currentUser = (existingUser as any[])[0]

    // Build update query dynamically
    const updates: string[] = []
    const values: any[] = []

    // Handle activation/deactivation
    if (body.is_active !== undefined) {
      updates.push('is_active = ?')
      values.push(body.is_active ? 1 : 0)
      console.log('🔄 [USERS API] Alterando status ativo para:', body.is_active)
    }

    // Handle other user fields
    if (body.username && body.username !== currentUser.username) {
      // Check if new username already exists
      const [usernameCheck] = await connection.execute(
        'SELECT id FROM users WHERE username = ? AND id != ?',
        [body.username, id]
      )
      
      if ((usernameCheck as any[]).length > 0) {
        return NextResponse.json(
          { error: 'Username já está em uso' },
          { status: 400 }
        )
      }
      
      updates.push('username = ?')
      values.push(body.username)
    }

    if (body.name) {
      updates.push('full_name = ?')
      values.push(body.name)
    }

    if (body.email && body.email !== currentUser.email) {
      // Check if new email already exists
      const [emailCheck] = await connection.execute(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [body.email, id]
      )
      
      if ((emailCheck as any[]).length > 0) {
        return NextResponse.json(
          { error: 'Email já está em uso' },
          { status: 400 }
        )
      }
      
      updates.push('email = ?')
      values.push(body.email)
    }

    if (body.role) {
      // Map frontend role to database role
      let dbRole = 'user'
      let isAdmin = 0
      
      if (body.role === 'ADMIN') {
        dbRole = 'admin'
        isAdmin = 1
      } else if (body.role === 'TECNICO') {
        dbRole = 'technician'
      } else if (body.role === 'GESTOR') {
        dbRole = 'manager'
      } else if (body.role === 'USUARIO') {
        dbRole = 'user'
      }
      
      updates.push('role = ?')
      values.push(dbRole)
      updates.push('is_admin = ?')
      values.push(isAdmin)
    }

    if (body.sector_id !== undefined) {
      updates.push('sector_id = ?')
      values.push(body.sector_id || null)
    }

    // Handle password update
    if (body.password && body.password.trim()) {
      const hashedPassword = await bcrypt.hash(body.password, 10)
      updates.push('password_hash = ?')
      values.push(hashedPassword)
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { error: 'Nenhum campo para atualizar' },
        { status: 400 }
      )
    }

    // Add updated_at timestamp
    updates.push('updated_at = NOW()')

    // Execute update
    const updateQuery = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`
    values.push(id)

    console.log('🔄 [USERS API] Query de atualização:', updateQuery)
    console.log('🔄 [USERS API] Valores:', values)

    await connection.execute(updateQuery, values)

    // Fetch updated user data
    const [updatedUser] = await connection.execute(`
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
      WHERE u.id = ?
    `, [id])

    const user = (updatedUser as any[])[0]

    // Transform to frontend format
    let frontendRole = 'USUARIO'
    if (user.is_admin) {
      frontendRole = 'ADMIN'
    } else if (user.role) {
      const roleUpper = user.role.toUpperCase()
      if (roleUpper === 'ADMIN' || roleUpper === 'ADMINISTRADOR') {
        frontendRole = 'ADMIN'
      } else if (roleUpper === 'GESTOR') {
        frontendRole = 'GESTOR'
      } else if (roleUpper === 'TECNICO' || roleUpper === 'TECHNICIAN') {
        frontendRole = 'TECNICO'
      } else {
        frontendRole = 'USUARIO'
      }
    }

    const responseUser = {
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

    console.log('✅ [USERS API] Usuário atualizado com sucesso:', responseUser.id)
    return NextResponse.json(responseUser)

  } catch (error) {
    console.error('❌ [USERS API] Erro ao atualizar usuário:', error)
    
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

// DELETE - Delete user by ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let connection: mysql.Connection | null = null

  try {
    const { id } = await params
    console.log('🗑️ [USERS API] Excluindo usuário ID:', id)

    if (!id) {
      return NextResponse.json(
        { error: 'ID do usuário é obrigatório' },
        { status: 400 }
      )
    }

    connection = await mysql.createConnection(dbConfig)
    console.log('✅ [USERS API] Conectado ao MariaDB')

    // Check if user exists
    const [existingUser] = await connection.execute(
      'SELECT id, username FROM users WHERE id = ?',
      [id]
    )

    if ((existingUser as any[]).length === 0) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      )
    }

    // Check for dependencies that prevent deletion
    console.log('🔍 [USERS API] Verificando dependências...')
    
    let dependencyCount = 0
    const dependencies: string[] = []

    // Check service orders
    const [serviceOrders] = await connection.execute(
      'SELECT COUNT(*) as count FROM service_orders WHERE assigned_to = ? OR created_by = ?',
      [id, id]
    )
    const serviceOrderCount = (serviceOrders as any[])[0].count
    if (serviceOrderCount > 0) {
      dependencyCount += serviceOrderCount
      dependencies.push(`${serviceOrderCount} ordem(ns) de serviço`)
    }

    // Check maintenance schedules
    const [maintenanceSchedules] = await connection.execute(
      'SELECT COUNT(*) as count FROM maintenance_schedules WHERE assigned_user_id = ? OR created_by = ?',
      [id, id]
    )
    const scheduleCount = (maintenanceSchedules as any[])[0].count
    if (scheduleCount > 0) {
      dependencyCount += scheduleCount
      dependencies.push(`${scheduleCount} agendamento(s) de manutenção`)
    }

    // Check notifications
    const [notifications] = await connection.execute(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ?',
      [id]
    )
    const notificationCount = (notifications as any[])[0].count
    if (notificationCount > 0) {
      dependencyCount += notificationCount
      dependencies.push(`${notificationCount} notificação(ões)`)
    }

    // Check user roles
    const [userRoles] = await connection.execute(
      'SELECT COUNT(*) as count FROM user_roles WHERE user_id = ?',
      [id]
    )
    const roleCount = (userRoles as any[])[0].count
    if (roleCount > 0) {
      dependencyCount += roleCount
      dependencies.push(`${roleCount} papel(éis) atribuído(s)`)
    }

    if (dependencyCount > 0) {
      console.log('❌ [USERS API] Usuário possui dependências:', dependencies)
      return NextResponse.json(
        { 
          error: `Não é possível excluir este usuário pois ele possui registros vinculados: ${dependencies.join(', ')}`,
          dependencyCount,
          dependencies
        },
        { status: 409 }
      )
    }

    // Delete user (no dependencies found)
    await connection.execute('DELETE FROM users WHERE id = ?', [id])

    console.log('✅ [USERS API] Usuário excluído com sucesso:', id)
    return NextResponse.json({
      success: true,
      message: 'Usuário excluído com sucesso'
    })

  } catch (error) {
    console.error('❌ [USERS API] Erro ao excluir usuário:', error)
    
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