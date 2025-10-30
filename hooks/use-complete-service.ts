'use client'

import { useState } from 'react'

export function useCompleteService() {
  const [isCompleting, setIsCompleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const completeService = async (orderId: string | number, serviceValue?: number) => {
    setIsCompleting(true)
    setError(null)

    try {
      console.log('🔍 DEBUG - Hook: Iniciando conclusão de ordem de serviço')
      console.log('🔍 DEBUG - Hook: orderId recebido:', orderId)
      console.log('🔍 DEBUG - Hook: tipo do orderId:', typeof orderId)
      console.log('🔍 DEBUG - Hook: orderId convertido para string:', String(orderId))
      console.log('🔍 DEBUG - Hook: serviceValue recebido:', serviceValue)

      // Buscar os dados atuais da ordem para manter os campos obrigatórios
      console.log('🔍 DEBUG - Hook: Buscando dados atuais da ordem...')
      const getCurrentOrderResponse = await fetch(`/api/service-orders/${orderId}`)
      
      if (!getCurrentOrderResponse.ok) {
        throw new Error('Erro ao buscar dados da ordem de serviço')
      }
      
      const currentOrderData = await getCurrentOrderResponse.json()
      console.log('🔍 DEBUG - Hook: Dados atuais da ordem:', currentOrderData)

      // Extrair os dados do objeto data retornado pela API
      const orderData = currentOrderData.data || currentOrderData
      console.log('🔍 DEBUG - Hook: Dados extraídos da ordem:', orderData)

      // Preparar o body com todos os campos necessários para o PUT
      const requestBody = {
        equipmentId: orderData.equipment_id,
        companyId: orderData.company_id,
        description: orderData.description,
        priority: orderData.priority,
        status: 'CONCLUIDA',
        cost: serviceValue || orderData.cost,
        scheduledDate: orderData.scheduled_date,
        completionDate: new Date().toISOString().split('T')[0], // Formato YYYY-MM-DD
        observations: orderData.observations,
        assignedTo: orderData.assigned_to,
        maintenanceTypeId: orderData.maintenance_type_id
      }

      if (serviceValue !== undefined && serviceValue !== null && !isNaN(serviceValue) && serviceValue > 0) {
        requestBody.cost = serviceValue
        console.log('💰 DEBUG - Hook: serviceValue recebido:', serviceValue)
        console.log('💰 DEBUG - Hook: tipo do serviceValue:', typeof serviceValue)
        console.log('💰 DEBUG - Hook: cost definido como:', requestBody.cost)
      } else {
        console.log('⚠️ DEBUG - Hook: serviceValue não fornecido ou inválido:', serviceValue)
      }

      // Verificar campos obrigatórios antes de enviar
      console.log('🔍 DEBUG - Hook: Verificando campos obrigatórios:')
      console.log('  - equipmentId:', requestBody.equipmentId, '(presente:', !!requestBody.equipmentId, ')')
      console.log('  - description:', requestBody.description, '(presente:', !!requestBody.description, ')')
      console.log('  - priority:', requestBody.priority, '(presente:', !!requestBody.priority, ')')
      console.log('  - status:', requestBody.status, '(presente:', !!requestBody.status, ')')

      console.log('📊 Dados enviados para API:', requestBody)
      console.log('🌐 DEBUG - Hook: URL da requisição:', `/api/service-orders/${orderId}`)

      const response = await fetch(`/api/service-orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      console.log('📡 Resposta da API:', response.status, response.statusText)
      console.log('🔍 DEBUG - Hook: URL final chamada:', response.url)

      if (!response.ok) {
        let errorData = {}
        let errorMessage = 'Erro ao concluir ordem de serviço'
        
        try {
          // Tentar ler o corpo da resposta como JSON
          const responseText = await response.text()
          console.log('🔍 DEBUG - Hook: Texto da resposta de erro:', responseText)
          
          if (responseText) {
            try {
              errorData = JSON.parse(responseText)
              errorMessage = errorData.error || errorData.message || errorData.details || errorMessage
            } catch (parseError) {
              console.error('❌ Erro ao fazer parse do JSON de erro:', parseError)
              errorMessage = responseText || errorMessage
            }
          }
        } catch (readError) {
          console.error('❌ Erro ao ler resposta de erro:', readError)
        }
        
        console.error('❌ Erro da API:', errorData)
        console.error('🔍 DEBUG - Hook: Detalhes do erro:', {
          status: response.status,
          statusText: response.statusText,
          url: response.url,
          errorData,
          errorMessage
        })
        
        throw new Error(errorMessage)
      }

      const data = await response.json()
      console.log('✅ Ordem concluída com sucesso:', data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(errorMessage)
      console.error('❌ Erro ao concluir ordem:', err)
      throw err
    } finally {
      setIsCompleting(false)
    }
  }

  return {
    isCompleting,
    completeService,
    error,
  }
}