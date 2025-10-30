'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Check } from 'lucide-react'
import { ConfirmationModal } from './confirmation-modal'
import { useCompleteService } from '@/hooks/use-complete-service'
import { toast } from 'sonner'

interface CompleteServiceButtonProps {
  orderId: number
  orderNumber: string
  equipmentName: string
  currentStatus: string
  estimatedCost?: number
  onComplete: (orderId: number) => void
}

export function CompleteServiceButton({
  orderId,
  orderNumber,
  equipmentName,
  currentStatus,
  estimatedCost = 0,
  onComplete
}: CompleteServiceButtonProps) {
  const [showModal, setShowModal] = useState(false)
  const [currentValue, setCurrentValue] = useState<number>(0)
  const { completeService, isCompleting, error } = useCompleteService()

  // Só mostra o botão para ordens ABERTA ou EM_ANDAMENTO
  if (currentStatus !== 'ABERTA' && currentStatus !== 'EM_ANDAMENTO') {
    return null
  }

  // Buscar dados atuais da ordem quando a modal for aberta
  useEffect(() => {
    if (showModal && orderId) {
      fetchOrderDetails()
    }
  }, [showModal, orderId])

  const fetchOrderDetails = async () => {
    try {
      const orderResponse = await fetch(`/api/service-orders/${orderId}`);
      if (orderResponse.ok) {
        const order = await orderResponse.json();
        // Priorizar: cost -> estimated_cost -> actual_cost -> estimatedCost prop -> 0
        const currentValue = order.cost || order.estimated_cost || order.actual_cost || estimatedCost || 0;
        setCurrentValue(currentValue);
      } else {
        setCurrentValue(estimatedCost || 0);
      }
    } catch (error) {
      console.error('Erro ao buscar detalhes da ordem:', error)
      console.log('🔍 DEBUG - CompleteServiceButton erro, usando prop estimatedCost:', estimatedCost)
      setCurrentValue(estimatedCost)
    }
  }

  const handleClick = () => {
    setShowModal(true)
  }

  const handleConfirm = async (serviceValue: number) => {
    try {
      await completeService(orderId, serviceValue)
      setShowModal(false)
      onComplete(orderId)
      toast.success('Ordem concluída com sucesso!')
    } catch (err) {
      console.error('Erro ao concluir ordem:', err)
      toast.error('Erro ao concluir ordem de serviço')
    }
  }

  const handleCancel = () => {
    setShowModal(false)
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={handleClick}
        className="bg-green-500 hover:bg-green-600 text-white border-green-500 hover:border-green-600 shadow-lg hover:shadow-xl transition-all duration-200"
        title="Concluir Serviço"
        disabled={isCompleting}
      >
        <Check className="h-4 w-4" />
      </Button>

      <ConfirmationModal
        isOpen={showModal}
        orderNumber={orderNumber}
        equipmentName={equipmentName}
        currentValue={currentValue}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        isLoading={isCompleting}
      />
    </>
  )
}