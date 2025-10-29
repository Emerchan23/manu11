'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Check, X, AlertTriangle } from 'lucide-react'

interface ConfirmationModalProps {
  isOpen: boolean
  orderNumber: string
  equipmentName: string
  currentValue?: number
  onConfirm: (serviceValue: number) => void
  onCancel: () => void
  isLoading: boolean
}

export function ConfirmationModal({
  isOpen,
  orderNumber,
  equipmentName,
  currentValue = 0,
  onConfirm,
  onCancel,
  isLoading
}: ConfirmationModalProps) {
  const [serviceValue, setServiceValue] = useState<string>('')
  const [error, setError] = useState<string>('')

  // Inicializar o valor quando a modal abrir
  useEffect(() => {
    if (isOpen) {
      // Garantir que currentValue seja um número válido antes de chamar toFixed
      const numValue = typeof currentValue === 'number' ? currentValue : parseFloat(currentValue as string) || 0
      setServiceValue(numValue.toFixed(2))
      setError('')
    }
  }, [isOpen, currentValue])

  const formatCurrency = (value: string) => {
    // Remove tudo que não é número ou vírgula/ponto
    const numericValue = value.replace(/[^\d.,]/g, '')
    
    // Substitui vírgula por ponto para cálculos
    const normalizedValue = numericValue.replace(',', '.')
    
    return normalizedValue
  }

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedValue = formatCurrency(e.target.value)
    setServiceValue(formattedValue)
    setError('')
  }

  const handleConfirm = () => {
    console.log('🔍 DEBUG - Modal handleConfirm iniciado')
    console.log('🔍 DEBUG - serviceValue original:', serviceValue)
    console.log('🔍 DEBUG - tipo do serviceValue:', typeof serviceValue)
    
    // Garantir que o valor seja convertido corretamente
    const cleanValue = serviceValue.replace(/[^\d.,]/g, '').replace(',', '.')
    console.log('🔍 DEBUG - cleanValue após limpeza:', cleanValue)
    
    const numericValue = parseFloat(cleanValue)
    console.log('🔍 DEBUG - numericValue após parseFloat:', numericValue)
    console.log('🔍 DEBUG - tipo do numericValue:', typeof numericValue)
    
    if (!serviceValue || isNaN(numericValue) || numericValue <= 0) {
      console.log('❌ DEBUG - Valor inválido detectado')
      setError('Por favor, insira um valor válido para o serviço')
      return
    }

    console.log('✅ DEBUG - Enviando valor para onConfirm:', numericValue)
    onConfirm(numericValue)
  }

  const displayValue = serviceValue ? `R$ ${parseFloat(serviceValue).toFixed(2).replace('.', ',')}` : ''

  return (
    <Dialog open={isOpen} onOpenChange={onCancel}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Confirmar Conclusão
          </DialogTitle>
          <DialogDescription>
            Confirme o valor do serviço e finalize a ordem de serviço.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4 space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="font-medium text-sm text-gray-600">Ordem:</span>
              <span className="text-sm font-semibold">{orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-sm text-gray-600">Equipamento:</span>
              <span className="text-sm">{equipmentName}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="serviceValue" className="text-sm font-medium">
              Valor do Serviço *
            </Label>
            <div className="relative">
              <Input
                id="serviceValue"
                type="text"
                placeholder="0,00"
                value={serviceValue}
                onChange={handleValueChange}
                className={`pl-8 ${error ? 'border-red-500' : ''}`}
                disabled={isLoading}
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
                R$
              </span>
            </div>
            {error && (
              <p className="text-red-500 text-xs mt-1">{error}</p>
            )}
            {displayValue && !error && (
              <p className="text-green-600 text-xs mt-1">
                Valor: {displayValue}
              </p>
            )}
          </div>
          
          <div className="text-sm text-gray-600">
            <p>Esta ação irá:</p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
              <li>Alterar o status para "CONCLUÍDA"</li>
              <li>Registrar a data e hora de conclusão</li>
              <li>Salvar o valor final do serviço</li>
              <li>Remover o botão de conclusão da interface</li>
            </ul>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <X className="h-4 w-4" />
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isLoading || !serviceValue}
            className="bg-green-500 hover:bg-green-600 text-white flex items-center gap-2"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            {isLoading ? 'Concluindo...' : 'Confirmar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}