'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { CalendarWidget } from '@/components/dashboard/CalendarWidget';
import { OperationalCharts } from '@/components/dashboard/OperationalCharts';
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';
import { useCalendarEvents } from '@/hooks/useCalendarEvents';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Dashboard() {
  const { data: metricsData, loading: metricsLoading } = useDashboardMetrics();
  const { data: calendarData, loading: calendarLoading } = useCalendarEvents();
  const { isAuthenticated, user, loading } = useAuth();
  const router = useRouter();

  // Verificar autenticação e redirecionar se necessário
  useEffect(() => {
    console.log('🔍 Dashboard - Estado completo:', { 
      isAuthenticated, 
      user: user ? { name: user.name, id: user.id } : null, 
      loading,
      localStorage: typeof window !== 'undefined' && localStorage.getItem('user') ? 'exists' : 'empty',
      cookie: typeof document !== 'undefined' && document.cookie.includes('user') ? 'exists' : 'empty'
    });
    
    // Aguardar o carregamento inicial antes de redirecionar
    if (loading) {
      console.log('⏳ Dashboard - Aguardando carregamento da autenticação...');
      return;
    }
    
    if (!isAuthenticated || !user) {
      console.log('❌ Dashboard - Usuário não autenticado, redirecionando para login');
      console.log('🔄 Dashboard - Executando router.push("/login")');
      // Usar replace ao invés de push para evitar loops
      router.replace('/login');
      return;
    }
    console.log('✅ Dashboard - Usuário autenticado:', user.name);
  }, [isAuthenticated, user, router, loading]);

  // Se ainda estiver carregando, mostrar loading
  if (loading) {
    console.log('⏳ Dashboard - Renderizando loading state');
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Carregando...</p>
        </div>
      </div>
    );
  }
  
  // Se não estiver autenticado, mostrar uma tela de redirecionamento ao invés de null
  if (!isAuthenticated || !user) {
    console.log('❌ Dashboard - Renderizando tela de redirecionamento');
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Redirecionando para login...</p>
        </div>
      </div>
    );
  }

  return (
    <MainLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Dashboard Principal
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Visão geral do sistema de manutenção hospitalar
          </p>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <MetricCard
            title="Equipamentos Ativos"
            value={metricsData?.metrics?.activeEquipment || metricsData?.metrics?.equipmentsActive || 0}
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            }
            color="blue"
            loading={metricsLoading}
          />
          
          <MetricCard
            title="Manutenções Pendentes"
            value={metricsData?.metrics?.pendingMaintenances || 0}
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            color="yellow"
            loading={metricsLoading}
          />
          
          
          <MetricCard
            title="Ordens de Serviço"
            value={metricsData?.metrics?.openServiceOrders || 0}
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            }
            color="green"
            loading={metricsLoading}
          />
        </div>

        {/* Calendar Widget - Full Width */}
        <div>
          <CalendarWidget
            events={calendarData?.events || []}
            loading={calendarLoading}
          />
        </div>

        {/* Operational Charts */}
        <div className="mt-8">
          <OperationalCharts
            monthlyStats={metricsData?.charts?.monthlyStats || []}
            costAnalysis={metricsData?.charts?.costAnalysis || []}
            companyPerformance={metricsData?.charts?.companyPerformance || []}
            loading={metricsLoading}
          />
        </div>
      </div>
    </MainLayout>
  );
}
