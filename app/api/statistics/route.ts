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

export async function GET(request: NextRequest) {
  let connection: mysql.Connection | null = null

  try {
    console.log('🔍 [STATISTICS] Iniciando busca de estatísticas...')

    // Conectar ao banco de dados
    connection = await mysql.createConnection(dbConfig)
    console.log('✅ [STATISTICS] Conectado ao MariaDB')

    // Buscar estatísticas gerais
    const [equipmentStats] = await connection.execute(`
      SELECT 
        COUNT(*) as total_equipment,
        COUNT(CASE WHEN is_active = 1 THEN 1 END) as active_equipment,
        COUNT(CASE WHEN is_active = 0 THEN 1 END) as inactive_equipment
      FROM equipment
    `)

    const [companyStats] = await connection.execute(`
      SELECT 
        COUNT(*) as total_companies,
        COUNT(CASE WHEN active = 1 THEN 1 END) as active_companies
      FROM companies
    `)

    const [serviceOrderStats] = await connection.execute(`
      SELECT 
        COUNT(*) as total_service_orders,
        COUNT(CASE WHEN status = 'aberta' THEN 1 END) as open_orders,
        COUNT(CASE WHEN status = 'em_andamento' THEN 1 END) as in_progress_orders,
        COUNT(CASE WHEN status = 'concluida' THEN 1 END) as completed_orders,
        COALESCE(SUM(estimated_cost), 0) as total_estimated_cost,
        COALESCE(AVG(estimated_cost), 0) as average_cost
      FROM service_orders
    `)

    const [maintenanceScheduleStats] = await connection.execute(`
      SELECT 
        COUNT(*) as total_schedules,
        COUNT(CASE WHEN status = 'pendente' THEN 1 END) as pending_schedules,
        COUNT(CASE WHEN status = 'concluida' THEN 1 END) as completed_schedules
      FROM maintenance_schedules
    `)

    // Buscar estatísticas mensais dos últimos 6 meses
    const [monthlyStats] = await connection.execute(`
      SELECT 
        YEAR(created_at) as year,
        MONTH(created_at) as month,
        COUNT(*) as service_orders_count,
        COALESCE(SUM(estimated_cost), 0) as monthly_cost
      FROM service_orders 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY YEAR(created_at), MONTH(created_at)
      ORDER BY year DESC, month DESC
      LIMIT 6
    `)

    const equipment = equipmentStats[0] || {}
    const companies = companyStats[0] || {}
    const serviceOrders = serviceOrderStats[0] || {}
    const schedules = maintenanceScheduleStats[0] || {}

    const response = {
      equipment: {
        total: parseInt(equipment.total_equipment) || 0,
        active: parseInt(equipment.active_equipment) || 0,
        inactive: parseInt(equipment.inactive_equipment) || 0
      },
      companies: {
        total: parseInt(companies.total_companies) || 0,
        active: parseInt(companies.active_companies) || 0
      },
      serviceOrders: {
        total: parseInt(serviceOrders.total_service_orders) || 0,
        open: parseInt(serviceOrders.open_orders) || 0,
        inProgress: parseInt(serviceOrders.in_progress_orders) || 0,
        completed: parseInt(serviceOrders.completed_orders) || 0,
        totalCost: parseFloat(serviceOrders.total_estimated_cost) || 0,
        averageCost: parseFloat(serviceOrders.average_cost) || 0
      },
      schedules: {
        total: parseInt(schedules.total_schedules) || 0,
        pending: parseInt(schedules.pending_schedules) || 0,
        completed: parseInt(schedules.completed_schedules) || 0
      },
      monthlyData: Array.isArray(monthlyStats) ? monthlyStats.map((item: any) => ({
        year: item.year,
        month: item.month,
        serviceOrdersCount: parseInt(item.service_orders_count) || 0,
        monthlyCost: parseFloat(item.monthly_cost) || 0
      })) : []
    }

    console.log('✅ [STATISTICS] Estatísticas carregadas com sucesso')
    console.log('📊 [STATISTICS] Dados:', response)

    return NextResponse.json(response)

  } catch (error) {
    console.error('❌ [STATISTICS] Erro ao buscar estatísticas:', error)
    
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
      console.log('🔌 [STATISTICS] Conexão com MariaDB fechada')
    }
  }
}