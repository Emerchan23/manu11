'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { MainLayout } from '@/components/layout/main-layout'
import { CalendarIcon, ArrowLeft, Save, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { formatCurrency, applyCurrencyMask, parseCurrencyValue } from '@/lib/currency'
import { PrioritySelect } from '@/components/ui/priority-select'

interface Equipment {
  id: number
  name: string
  model: string
  patrimonio: string
}

interface Company {
  id: number
  name: string
}

interface MaintenanceType {
  id: number
  name: string
  description: string
  category: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface MaintenancePlan {
  id: number
  name: string
  description: string
  maintenance_type: string
  frequency_days: number
  estimated_cost: number
  estimated_duration_hours: number
  active: boolean
}

interface User {
  id: number
  name: string
  username: string
}

interface Schedule {
  id: number
  equipment_id: number
  maintenance_type: string
  description: string
  scheduled_date: string
  priority: string
  assigned_user_id?: number
  estimated_cost?: number
  status: string
  equipment_name?: string
  company_name?: string
  company_id?: number
  observations?: string
  maintenance_plan_id?: number
}

export default function EditarAgendamento() {
  const router = useRouter()
  const params = useParams()
  const scheduleId = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [maintenancePlans, setMaintenancePlans] = useState<MaintenancePlan[]>([])
  const [selectedDate, setSelectedDate] = useState<Date>()

  // Lista fixa e limpa dos tipos de manutenção
  const maintenanceTypes = [
    { id: 1, name: 'Corretiva', description: 'Manutenção corretiva para reparo', category: 'corretiva', isActive: true },
    { id: 2, name: 'Preventiva', description: 'Manutenção preventiva programada', category: 'preventiva', isActive: true },
    { id: 3, name: 'Emergência', description: 'Manutenção de emergência', category: 'emergencial', isActive: true },
    { id: 4, name: 'Preditiva', description: 'Manutenção baseada em condição', category: 'preditiva', isActive: true }
  ]

  const [formData, setFormData] = useState({
    equipment_id: '',
    maintenance_type: '',
    description: '',
    scheduled_date: '',
    priority: 'media',
    assigned_user_id: '',
    estimated_cost: '',
    status: 'agendado',
    maintenance_plan_id: '',
    company_id: '',
    observations: ''
  })

  // Carregar dados iniciais
  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('🔄 Carregando dados iniciais...')
        
        // Carregar agendamento
        const scheduleResponse = await fetch(`/api/agendamentos/${scheduleId}`)
        const scheduleResult = await scheduleResponse.json()
        
        if (!scheduleResult.success) {
          throw new Error('Agendamento não encontrado')
        }

        const scheduleData = scheduleResult.data
        console.log('📋 Dados do agendamento carregados:', scheduleData)
        console.log('🔧 maintenance_type do banco:', scheduleData.maintenance_type)
        console.log('👤 assigned_user_id do banco:', scheduleData.assigned_user_id)
        
        setSchedule(scheduleData)

        // Carregar outros dados em paralelo (removida chamada para maintenance-types)
        const [equipmentRes, companiesRes, usersRes, maintenancePlansRes] = await Promise.all([
          fetch('/api/equipment'),
          fetch('/api/companies'),
          fetch('/api/users'),
          fetch('/api/maintenance-plans')
        ])

        const [equipmentData, companiesData, usersData, maintenancePlansData] = await Promise.all([
          equipmentRes.json(),
          companiesRes.json(),
          usersRes.json(),
          maintenancePlansRes.json()
        ])

        console.log('👥 Usuários disponíveis (API response):', usersData)
        console.log('👥 Usuários disponíveis (array):', Array.isArray(usersData) ? usersData : usersData.data)
        console.log('🏢 Empresas disponíveis:', companiesData.companies)

        setEquipment(equipmentData.data || [])
        setCompanies(companiesData.companies || [])
        setUsers(Array.isArray(usersData) ? usersData : (usersData.data || []))
        setMaintenancePlans(maintenancePlansData.data || [])

        // Mapear maintenance_type do ENUM para ID usando lista fixa
        let maintenanceTypeId = ''
        if (scheduleData.maintenance_type) {
          console.log('🔍 Procurando tipo de manutenção para:', scheduleData.maintenance_type)
          
          // Mapear tipos do banco para IDs da lista fixa
          const typeMapping: { [key: string]: string } = {
            'CORRETIVA': '1',
            'PREVENTIVA': '2', 
            'EMERGENCIAL': '3',
            'PREDITIVA': '4',
            'corretiva': '1',
            'preventiva': '2',
            'emergencial': '3', 
            'preditiva': '4',
            'Corretiva': '1',
            'Preventiva': '2',
            'Emergência': '3',
            'Preditiva': '4'
          }
          
          maintenanceTypeId = typeMapping[scheduleData.maintenance_type] || '1' // Default para Corretiva
          console.log('✅ Tipo de manutenção mapeado:', scheduleData.maintenance_type, '-> ID:', maintenanceTypeId)
        }

        // Configurar dados do formulário
        const initialFormData = {
          equipment_id: scheduleData.equipment_id?.toString() || '',
          maintenance_type: maintenanceTypeId,
          description: scheduleData.description || '',
          scheduled_date: scheduleData.scheduled_date || '',
          priority: scheduleData.priority?.toLowerCase() || 'media',
          assigned_user_id: scheduleData.assigned_user_id ? scheduleData.assigned_user_id.toString() : '',
          estimated_cost: scheduleData.estimated_cost?.toString() || '',
          status: scheduleData.status?.toLowerCase() || 'agendado',
          maintenance_plan_id: scheduleData.maintenance_plan_id?.toString() || '',
          company_id: scheduleData.company_id?.toString() || '',
          observations: scheduleData.observations || ''
        }

        console.log('📋 Dados iniciais do formulário:', JSON.stringify(initialFormData, null, 2))
        console.log('🔧 maintenance_type inicial mapeado:', initialFormData.maintenance_type)
        
        setFormData(initialFormData)

        // Configurar data selecionada
        if (scheduleData.scheduled_date) {
          const date = new Date(scheduleData.scheduled_date)
          if (!isNaN(date.getTime())) {
            setSelectedDate(date)
          }
        }

      } catch (error) {
        console.error('Erro ao carregar dados:', error)
        toast.error('Erro ao carregar dados do agendamento')
      } finally {
        setLoading(false)
      }
    }

    if (scheduleId) {
      loadData()
    }
  }, [scheduleId])

  const handleInputChange = (field: string, value: string) => {
    console.log(`🔄 Campo alterado: ${field} = ${value}`)
    
    // Debug específico para campos problemáticos
    if (field === 'maintenance_type') {
      console.log('🔧 MAINTENANCE_TYPE - INÍCIO DO DEBUG DETALHADO')
      console.log('🔧 MAINTENANCE_TYPE - Valor selecionado:', value)
      console.log('🔧 MAINTENANCE_TYPE - Tipo do valor:', typeof value)
      console.log('🔧 MAINTENANCE_TYPE - Valor é string vazia?', value === '')
      console.log('🔧 MAINTENANCE_TYPE - Valor é "none"?', value === 'none')
      
      const selectedType = maintenanceTypes.find(t => t.id.toString() === value)
      console.log('🔧 MAINTENANCE_TYPE - Tipo encontrado:', selectedType)
      console.log('🔧 MAINTENANCE_TYPE - Estado anterior do formData:', formData.maintenance_type)
      
      const finalValue = value === 'none' ? '' : value
      console.log('🔧 MAINTENANCE_TYPE - Valor final que será definido:', finalValue)
      console.log('🔧 MAINTENANCE_TYPE - Tipo do valor final:', typeof finalValue)
      
      // Log de todos os tipos disponíveis
      console.log('🔧 MAINTENANCE_TYPE - Todos os tipos disponíveis:')
      maintenanceTypes.forEach(type => {
        console.log(`  ID: ${type.id} (${typeof type.id}) - Nome: "${type.name}" - Categoria: "${type.category}"`)
      })
      
      console.log('🔧 MAINTENANCE_TYPE - FIM DO DEBUG DETALHADO')
    }
    
    if (field === 'assigned_user_id') {
      console.log('👤 ASSIGNED_USER_ID - Valor selecionado:', value)
      const selectedUser = users.find(u => u.id.toString() === value)
      console.log('👤 ASSIGNED_USER_ID - Usuário encontrado:', selectedUser)
    }
    
    const newFormData = {
      ...formData,
      [field]: value === 'none' ? '' : value
    }
    
    console.log(`📝 Estado completo do formData após alteração de ${field}:`, newFormData)
    
    // Log específico para verificar se o maintenance_type foi realmente alterado
    if (field === 'maintenance_type') {
      console.log('🔧 VERIFICAÇÃO FINAL - maintenance_type no newFormData:', newFormData.maintenance_type)
      console.log('🔧 VERIFICAÇÃO FINAL - Tipo:', typeof newFormData.maintenance_type)
      console.log('🔧 VERIFICAÇÃO FINAL - É diferente do anterior?', newFormData.maintenance_type !== formData.maintenance_type)
    }
    
    setFormData(newFormData)
    
    // Log após setFormData para verificar se o estado foi atualizado
    setTimeout(() => {
      if (field === 'maintenance_type') {
        console.log('🔧 VERIFICAÇÃO PÓS-SETSTATE - formData.maintenance_type:', formData.maintenance_type)
      }
    }, 100)
  }

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date)
      // Manter a hora atual se já existir
      const currentTime = formData.scheduled_date ? new Date(formData.scheduled_date) : new Date()
      const newDateTime = new Date(date)
      newDateTime.setHours(currentTime.getHours(), currentTime.getMinutes(), 0, 0)
      const formattedDateTime = format(newDateTime, 'yyyy-MM-dd\'T\'HH:mm:ss.SSS\'Z\'')
      handleInputChange('scheduled_date', formattedDateTime)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      console.log('🚀 INICIANDO SUBMIT - Estado completo do formData:', JSON.stringify(formData, null, 2));
      console.log('🔧 MAINTENANCE_TYPE específico:', {
        valor: formData.maintenance_type,
        tipo: typeof formData.maintenance_type,
        isNull: formData.maintenance_type === null,
        isUndefined: formData.maintenance_type === undefined,
        isEmpty: formData.maintenance_type === ''
      });

      // Validação crítica do maintenance_type
      if (!formData.maintenance_type) {
        console.error('❌ ERRO CRÍTICO: maintenance_type está vazio!');
        toast.error("Por favor, selecione um tipo de manutenção")
        return;
      }

      // Preparar dados para envio - USANDO A ESTRUTURA EXATA DA PÁGINA QUE FUNCIONA
      const submitData = {
        equipment_id: parseInt(formData.equipment_id),
        company_id: parseInt(formData.company_id),
        maintenance_type: formData.maintenance_type, // String ID como esperado pela API
        maintenance_plan_id: formData.maintenance_plan_id ? parseInt(formData.maintenance_plan_id) : null,
        scheduled_date: formData.scheduled_date,
        priority: formData.priority,
        assigned_user_id: formData.assigned_user_id ? parseInt(formData.assigned_user_id) : null,
        estimated_cost: formData.estimated_cost ? parseFloat(formData.estimated_cost) : null,
        description: formData.description,
        observations: formData.observations,
        status: formData.status
      }

      console.log('📤 DADOS PREPARADOS PARA ENVIO:', JSON.stringify(submitData, null, 2));
      console.log('🔧 MAINTENANCE_TYPE no submitData:', {
        valor: submitData.maintenance_type,
        tipo: typeof submitData.maintenance_type,
        valorNumerico: parseInt(submitData.maintenance_type)
      });

      // Log detalhado antes do fetch
      console.log('🌐 INICIANDO FETCH para:', `/api/agendamentos/${scheduleId}`);
      console.log('📋 Body do request:', JSON.stringify(submitData));

      const response = await fetch(`/api/agendamentos/${scheduleId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
        credentials: 'include'
      })

      console.log('📡 RESPOSTA DA API - Status:', response.status);
      console.log('📡 RESPOSTA DA API - StatusText:', response.statusText);
      console.log('📡 RESPOSTA DA API - Headers:', Object.fromEntries(response.headers.entries()));

      let result;
      try {
        result = await response.json()
        console.log('📋 RESULTADO COMPLETO DA API:', JSON.stringify(result, null, 2));
      } catch (parseError) {
        console.error('❌ ERRO AO PARSEAR JSON DA RESPOSTA:', parseError);
        console.log('📄 Resposta raw:', await response.text());
        throw new Error('Resposta inválida do servidor');
      }

      if (result.success) {
        console.log('✅ SUCESSO! Agendamento atualizado');
        toast.success("Agendamento atualizado com sucesso!")
        
        // CORREÇÃO: Re-mapear o maintenance_type da resposta da API
        if (result.data && result.data.maintenance_type) {
          console.log('🔄 REMAPEANDO maintenance_type da resposta:', result.data.maintenance_type);
          
          // Encontrar o ID correspondente ao ENUM retornado
          const matchingType = maintenanceTypes.find(type => {
            const categoryToEnumMap = {
              'PREVENTIVA': 'PREVENTIVA',
              'CORRETIVA': 'CORRETIVA', 
              'PREDITIVA': 'PREDITIVA',
              'EMERGENCIAL': 'EMERGENCIAL'
            }
            return categoryToEnumMap[type.category] === result.data.maintenance_type
          })
          
          if (matchingType) {
            console.log('✅ Tipo encontrado para remapeamento:', matchingType);
            setFormData(prev => ({
              ...prev,
              maintenance_type: matchingType.id.toString()
            }))
          }
        }
        
        router.push('/agendamentos')
      } else {
        console.error('❌ ERRO DA API:', result.error);
        console.error('❌ DETALHES COMPLETOS DO ERRO:', result);
        toast.error(result.error || "Erro ao atualizar agendamento")
      }
    } catch (error) {
      console.error('💥 ERRO NO CATCH:', error)
      console.error('💥 STACK TRACE:', error.stack);
      toast.error("Erro de conexão com o servidor")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Carregando agendamento...</span>
        </div>
      </MainLayout>
    )
  }

  if (!schedule) {
    return (
      <MainLayout>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Agendamento não encontrado</h1>
          <Button onClick={() => router.push('/agendamentos')} className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar para Agendamentos
          </Button>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => router.push('/agendamentos')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold">Editar Agendamento #{scheduleId}</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informações do Agendamento</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Equipamento */}
                <div className="space-y-2">
                  <Label htmlFor="equipment_id">Equipamento *</Label>
                  <Select
                    value={formData.equipment_id}
                    onValueChange={(value) => handleInputChange('equipment_id', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o equipamento" />
                    </SelectTrigger>
                    <SelectContent>
                      {equipment.map((item) => (
                        <SelectItem key={item.id} value={item.id.toString()}>
                          {item.name} - {item.model} ({item.patrimonio})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Empresa Prestadora */}
                <div className="space-y-2">
                  <Label htmlFor="company_id">Empresa Prestadora</Label>
                  <Select
                    value={formData.company_id}
                    onValueChange={(value) => handleInputChange('company_id', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma empresa prestadora" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Nenhuma empresa</SelectItem>
                      {companies.map((company) => (
                        <SelectItem key={company.id} value={company.id.toString()}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Tipo de Manutenção */}
                <div className="space-y-2">
                  <Label htmlFor="maintenanceType">Tipo de Manutenção *</Label>
                  <Select
                    value={formData.maintenance_type}
                    onValueChange={(value) => handleInputChange('maintenance_type', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {maintenanceTypes
                        .filter(type => type.isActive)
                        .map((type) => (
                        <SelectItem key={type.id} value={type.id.toString()}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Plano de Manutenção */}
                <div className="space-y-2">
                  <Label htmlFor="maintenancePlan">Plano de Manutenção (opcional)</Label>
                  <Select
                    value={formData.maintenance_plan_id}
                    onValueChange={(value) => handleInputChange('maintenance_plan_id', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um plano" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Nenhum plano</SelectItem>
                      {maintenancePlans.map((plan) => (
                        <SelectItem key={plan.id} value={plan.id.toString()}>
                          {plan.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Data Agendada */}
                <div className="space-y-2">
                  <Label>Data Agendada *</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !selectedDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {selectedDate ? (
                            format(selectedDate, "dd/MM/yyyy", { locale: ptBR })
                          ) : (
                            <span>Selecione a data</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={handleDateSelect}
                          initialFocus
                          locale={ptBR}
                        />
                      </PopoverContent>
                    </Popover>
                    <Input
                      type="time"
                      value={(() => {
                        try {
                          if (formData.scheduled_date) {
                            const date = new Date(formData.scheduled_date)
                            if (!isNaN(date.getTime())) {
                              return format(date, 'HH:mm')
                            }
                          }
                          return ''
                        } catch (error) {
                          console.error('Erro ao formatar horário:', error)
                          return ''
                        }
                      })()}
                      onChange={(e) => {
                        if (selectedDate && e.target.value) {
                          const [hours, minutes] = e.target.value.split(':')
                          const newDate = new Date(selectedDate)
                          newDate.setHours(parseInt(hours), parseInt(minutes), 0, 0)
                          const formattedDateTime = format(newDate, 'yyyy-MM-dd\'T\'HH:mm:ss.SSS\'Z\'')
                          handleInputChange('scheduled_date', formattedDateTime)
                          setSelectedDate(newDate)
                        }
                      }}
                      placeholder="00:00"
                    />
                  </div>
                </div>

                {/* Prioridade */}
                <div className="space-y-2">
                  <Label htmlFor="priority">Prioridade</Label>
                  <PrioritySelect
                    value={formData.priority}
                    onValueChange={(value) => handleInputChange('priority', value)}
                    variant="schedule"
                    placeholder="Selecione a prioridade"
                  />
                </div>

                {/* Status */}
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => handleInputChange('status', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="agendado">Agendado</SelectItem>
                      <SelectItem value="em_andamento">Em Andamento</SelectItem>
                      <SelectItem value="concluido">Concluído</SelectItem>
                      <SelectItem value="cancelado">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Responsável */}
                <div className="space-y-2">
                  <Label htmlFor="assigned_user_id">Responsável (opcional)</Label>
                  <Select
                    value={formData.assigned_user_id}
                    onValueChange={(value) => handleInputChange('assigned_user_id', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um responsável" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Nenhum responsável</SelectItem>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={user.id.toString()}>
                          {user.name} ({user.username})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Custo Estimado */}
                <div className="space-y-2">
                  <Label htmlFor="estimated_cost">Custo Estimado (R$)</Label>
                  <Input
                    id="estimated_cost"
                    type="text"
                    value={formData.estimated_cost && parseFloat(formData.estimated_cost) > 0 ? formatCurrency(parseFloat(formData.estimated_cost)) : ''}
                    onChange={(e) => {
                      const maskedValue = applyCurrencyMask(e.target.value)
                      e.target.value = maskedValue
                      const numericValue = parseCurrencyValue(maskedValue)
                      handleInputChange('estimated_cost', numericValue.toString())
                    }}
                    placeholder="R$ 0,00"
                  />
                </div>
              </div>

              {/* Descrição */}
              <div className="space-y-2">
                <Label htmlFor="description">Descrição *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Descreva o serviço de manutenção..."
                  rows={4}
                  required
                />
              </div>

              {/* Observações */}
              <div className="space-y-2">
                <Label htmlFor="observations">Observações</Label>
                <Textarea
                  id="observations"
                  value={formData.observations}
                  onChange={(e) => handleInputChange('observations', e.target.value)}
                  placeholder="Observações adicionais..."
                  rows={3}
                />
              </div>

              {/* Botões */}
              <div className="flex gap-4 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/agendamentos')}
                  disabled={saving}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Salvar Alterações
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}