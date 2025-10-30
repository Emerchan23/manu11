'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MainLayout } from '@/components/layout/main-layout'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight,
  Plus,
  Filter,
  Download,
  ArrowLeft,
  Clock,
  Wrench,
  User,
  AlertTriangle,
  X
} from 'lucide-react'
import Link from 'next/link'
import { apiCall } from '@/lib/api'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

interface CalendarEvent {
  id: string
  title: string
  date: Date
  time: string
  type: 'preventiva' | 'corretiva' | 'preditiva'
  priority: 'alta' | 'media' | 'baixa'
  equipment: string
  responsible?: string
  status: 'agendado' | 'em_andamento' | 'concluido' | 'cancelado'
}

interface Filters {
  status: string[]
  type: string[]
  priority: string[]
  dateFrom: string
  dateTo: string
}

// Componente DatePicker personalizado
interface DatePickerProps {
  value: string
  onChange: (date: string) => void
  placeholder?: string
  id?: string
}

function DatePicker({ value, onChange, placeholder = "Selecione uma data", id }: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    value ? new Date(value) : undefined
  )

  // Sincronizar estado interno com valor externo
  useEffect(() => {
    if (value) {
      setSelectedDate(new Date(value))
    } else {
      setSelectedDate(undefined)
    }
  }, [value])

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date)
      // Converter para formato ISO (YYYY-MM-DD) para compatibilidade
      const isoDate = date.toISOString().split('T')[0]
      onChange(isoDate)
    } else {
      setSelectedDate(undefined)
      onChange('')
    }
    setOpen(false)
  }

  const formatDateToBrazilian = (date: Date) => {
    return date.toLocaleDateString('pt-BR')
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          className="w-full justify-start text-left font-normal"
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {selectedDate ? formatDateToBrazilian(selectedDate) : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleDateSelect}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}

export default function CalendarioAgendamentosPage() {
  const router = useRouter()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [filteredEvents, setFilteredEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  
  // Estados para filtros
  const [showFiltersModal, setShowFiltersModal] = useState(false)
  const [filters, setFilters] = useState<Filters>({
    status: [],
    type: [],
    priority: [],
    dateFrom: '',
    dateTo: ''
  })
  const [hasActiveFilters, setHasActiveFilters] = useState(false)

  // Fetch real data from API
  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        const data = await apiCall('/maintenance-schedules')
        console.log('API Response:', data) // Debug log
        
        if (data.success && data.data) {
          // Convert API data to calendar events
          const calendarEvents: CalendarEvent[] = data.data.map((schedule: any) => {
            console.log('Processing schedule:', schedule) // Debug log
            
            const eventDate = new Date(schedule.scheduled_date)
            console.log('Original date:', schedule.scheduled_date, 'Parsed date:', eventDate) // Debug log
            
            // Map maintenance_type from database values
            const maintenanceTypeMap = {
              'PREVENTIVA': 'preventiva',
              'CORRETIVA': 'corretiva', 
              'PREDITIVA': 'preditiva',
              'EMERGENCIAL': 'corretiva'
            }
            
            // Map priority from database values
            const priorityMap = {
              'CRITICA': 'alta',
              'ALTA': 'alta',
              'MEDIA': 'media',
              'BAIXA': 'baixa'
            }
            
            // Map status from database values
            const statusMap = {
              'AGENDADA': 'agendado',
              'EM_ANDAMENTO': 'em_andamento',
              'CONCLUIDA': 'concluido',
              'CANCELADA': 'cancelado',
              'CONVERTIDA': 'concluido'
            }
            
            return {
              id: schedule.id.toString(),
              title: `${schedule.maintenance_type === 'PREVENTIVA' ? 'Manutenção Preventiva' : 
                      schedule.maintenance_type === 'CORRETIVA' ? 'Manutenção Corretiva' : 
                      schedule.maintenance_type === 'PREDITIVA' ? 'Manutenção Preditiva' :
                      'Manutenção Emergencial'} - ${schedule.equipment_name || 'Equipamento'}`,
              date: eventDate,
              time: schedule.scheduled_time || '08:00',
              type: maintenanceTypeMap[schedule.maintenance_type] || 'preventiva',
              priority: priorityMap[schedule.priority] || 'media',
              equipment: schedule.equipment_name || 'Equipamento não identificado',
              responsible: schedule.assigned_user_name || schedule.created_by_name,
              status: statusMap[schedule.status] || 'agendado'
            }
          })
          
          console.log('Calendar Events:', calendarEvents) // Debug log
          setEvents(calendarEvents)
          
          // Navigate to the month of the first event if we have events
          if (calendarEvents.length > 0) {
            const firstEventDate = calendarEvents[0].date
            console.log('Setting current date to:', firstEventDate) // Debug log
            setCurrentDate(new Date(firstEventDate.getFullYear(), firstEventDate.getMonth(), 1))
          }
        }
      } catch (error) {
        console.error('Error fetching schedules:', error)
        setEvents([])
      } finally {
        setLoading(false)
      }
    }

    fetchSchedules()
  }, [])

  // Função para aplicar filtros
  const applyFilters = (eventsToFilter: CalendarEvent[]) => {
    let filtered = [...eventsToFilter]

    // Filtro por status
    if (filters.status.length > 0) {
      filtered = filtered.filter(event => filters.status.includes(event.status))
    }

    // Filtro por tipo
    if (filters.type.length > 0) {
      filtered = filtered.filter(event => filters.type.includes(event.type))
    }

    // Filtro por prioridade
    if (filters.priority.length > 0) {
      filtered = filtered.filter(event => filters.priority.includes(event.priority))
    }

    // Filtro por data
    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom)
      filtered = filtered.filter(event => event.date >= fromDate)
    }

    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo)
      toDate.setHours(23, 59, 59, 999) // Incluir todo o dia
      filtered = filtered.filter(event => event.date <= toDate)
    }

    return filtered
  }

  // useEffect para aplicar filtros quando events ou filters mudarem
  useEffect(() => {
    const filtered = applyFilters(events)
    setFilteredEvents(filtered)
    
    // Verificar se há filtros ativos
    const hasFilters = filters.status.length > 0 || 
                      filters.type.length > 0 || 
                      filters.priority.length > 0 || 
                      filters.dateFrom !== '' || 
                      filters.dateTo !== ''
    setHasActiveFilters(hasFilters)
  }, [events, filters])

  // Função para limpar filtros
  const clearFilters = () => {
    setFilters({
      status: [],
      type: [],
      priority: [],
      dateFrom: '',
      dateTo: ''
    })
  }

  // Função para sanitizar texto removendo caracteres especiais
  const sanitizeText = (text: string | null | undefined): string => {
    if (!text) return 'N/A'
    return text.toString()
      .replace(/[^\w\s\-\.\,\:\(\)]/g, '') // Remove caracteres especiais
      .trim()
      .substring(0, 50) // Limita o tamanho
  }

  // Função para validar e formatar data
  const formatSafeDate = (date: Date | null | undefined): string => {
    if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
      return 'Data inválida'
    }
    try {
      return date.toLocaleDateString('pt-BR')
    } catch (error) {
      return 'Data inválida'
    }
  }

  // Função para exportar dados em PDF
  const exportData = () => {
    try {
      const dataToExport = hasActiveFilters ? filteredEvents : events
      
      if (!dataToExport || dataToExport.length === 0) {
        alert('Não há dados para exportar.')
        return
      }

      // Validar dados antes de processar
      const validEvents = dataToExport.filter(event => {
        return event && 
               event.date && 
               event.date instanceof Date && 
               !isNaN(event.date.getTime())
      })

      if (validEvents.length === 0) {
        alert('Não há dados válidos para exportar.')
        return
      }

      // Criar novo documento PDF
      const doc = new jsPDF()
      
      // Configurações de cores
      const primaryColor = [139, 69, 19] // Marrom corporativo
      const secondaryColor = [245, 245, 245] // Cinza claro
      const textColor = [51, 51, 51] // Cinza escuro
      
      // Cabeçalho do documento
      doc.setFillColor(...primaryColor)
      doc.rect(0, 0, 210, 40, 'F')
      
      // Título principal
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(20)
      doc.setFont('helvetica', 'bold')
      doc.text('SISTEMA DE MANUTENÇÃO', 105, 15, { align: 'center' })
      
      doc.setFontSize(16)
      doc.text('Relatório de Agendamentos', 105, 25, { align: 'center' })
      
      doc.setFontSize(12)
      doc.setFont('helvetica', 'normal')
      doc.text('Calendário de Manutenção', 105, 32, { align: 'center' })
      
      // Informações do relatório
      doc.setTextColor(...textColor)
      doc.setFontSize(10)
      const currentDate = new Date()
      const reportDate = formatSafeDate(currentDate)
      const reportTime = currentDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      
      doc.text(`Data de geração: ${reportDate} às ${reportTime}`, 20, 50)
      doc.text(`Total de agendamentos: ${validEvents.length}`, 20, 57)
      
      // Mostrar filtros ativos se houver
      let yPosition = 64
      if (hasActiveFilters) {
        doc.setFont('helvetica', 'bold')
        doc.text('Filtros aplicados:', 20, yPosition)
        doc.setFont('helvetica', 'normal')
        yPosition += 7
        
        if (filters.status.length > 0) {
          doc.text(`• Status: ${filters.status.join(', ')}`, 25, yPosition)
          yPosition += 5
        }
        if (filters.type.length > 0) {
          doc.text(`• Tipo: ${filters.type.join(', ')}`, 25, yPosition)
          yPosition += 5
        }
        if (filters.priority.length > 0) {
          doc.text(`• Prioridade: ${filters.priority.join(', ')}`, 25, yPosition)
          yPosition += 5
        }
        if (filters.dateFrom || filters.dateTo) {
          const dateFrom = filters.dateFrom ? formatSafeDate(new Date(filters.dateFrom)) : 'Início'
          const dateTo = filters.dateTo ? formatSafeDate(new Date(filters.dateTo)) : 'Fim'
          doc.text(`• Período: ${dateFrom} até ${dateTo}`, 25, yPosition)
          yPosition += 5
        }
        yPosition += 5
      }
      
      // Preparar dados para a tabela com sanitização
      const tableData = validEvents.map(event => [
        formatSafeDate(event.date),
        sanitizeText(event.time || '08:00'),
        sanitizeText(event.title),
        sanitizeText(event.equipment),
        event.type === 'preventiva' ? 'Preventiva' : 
        event.type === 'corretiva' ? 'Corretiva' : 'Preditiva',
        event.priority === 'alta' ? 'Alta' : 
        event.priority === 'media' ? 'Média' : 'Baixa',
        event.status === 'agendado' ? 'Agendado' :
        event.status === 'em_andamento' ? 'Em Andamento' :
        event.status === 'concluido' ? 'Concluído' : 'Cancelado',
        sanitizeText(event.responsible || 'Não definido')
      ])
      
      // Criar tabela com larguras ajustadas (total: ~180mm)
      autoTable(doc, {
        head: [['Data', 'Horário', 'Título', 'Equipamento', 'Tipo', 'Prioridade', 'Status', 'Responsável']],
        body: tableData,
        startY: yPosition + 5,
        theme: 'striped',
        headStyles: {
          fillColor: primaryColor,
          textColor: [255, 255, 255],
          fontSize: 9,
          fontStyle: 'bold',
          halign: 'center'
        },
        bodyStyles: {
          fontSize: 8,
          textColor: textColor
        },
        alternateRowStyles: {
          fillColor: secondaryColor
        },
        columnStyles: {
          0: { cellWidth: 18, halign: 'center' }, // Data
          1: { cellWidth: 15, halign: 'center' }, // Horário
          2: { cellWidth: 30 }, // Título
          3: { cellWidth: 25 }, // Equipamento
          4: { cellWidth: 18, halign: 'center' }, // Tipo
          5: { cellWidth: 18, halign: 'center' }, // Prioridade
          6: { cellWidth: 20, halign: 'center' }, // Status
          7: { cellWidth: 22 } // Responsável
        },
        margin: { left: 15, right: 15 },
        didDrawPage: function (data: any) {
          try {
            // Rodapé simplificado
            const pageHeight = doc.internal.pageSize.height
            doc.setFontSize(8)
            doc.setTextColor(128, 128, 128)
            doc.text('Sistema de Gestão de Manutenção', 105, pageHeight - 15, { align: 'center' })
            
            // Numeração de páginas simples
            const pageNumber = data.pageNumber || 1
            doc.text(`Página ${pageNumber}`, 190, pageHeight - 10, { align: 'right' })
          } catch (error) {
            console.error('Erro no rodapé:', error)
          }
        }
      })
      
      // Nome do arquivo com data e hora
      const now = new Date()
      const dateStr = now.toLocaleDateString('pt-BR').replace(/\//g, '')
      const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }).replace(':', '')
      const fileName = `agendamentos_calendario_${dateStr}_${timeStr}.pdf`
      
      // Salvar o PDF
      doc.save(fileName)
      
    } catch (error) {
      console.error('Erro ao gerar PDF:', error)
      alert('Erro ao gerar o PDF. Tente novamente.')
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'preventiva': return 'bg-blue-100 text-blue-800'
      case 'corretiva': return 'bg-red-100 text-red-800'
      case 'preditiva': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'alta': return 'bg-red-100 text-red-800'
      case 'media': return 'bg-yellow-100 text-yellow-800'
      case 'baixa': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'agendado': return 'bg-blue-100 text-blue-800'
      case 'em_andamento': return 'bg-amber-100 text-amber-800'
      case 'concluido': return 'bg-green-100 text-green-800'
      case 'cancelado': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const getEventsForDate = (date: Date) => {
    const eventsToUse = hasActiveFilters ? filteredEvents : events
    return eventsToUse.filter(event => 
      event.date.toDateString() === date.toDateString()
    )
  }

  const renderCalendarGrid = () => {
    const daysInMonth = getDaysInMonth(currentDate)
    const firstDay = getFirstDayOfMonth(currentDate)
    const days = []
    
    // Dias vazios no início
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 border border-gray-200"></div>)
    }
    
    // Dias do mês
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
      const dayEvents = getEventsForDate(date)
      const isToday = new Date().toDateString() === date.toDateString()
      const isSelected = selectedDate?.toDateString() === date.toDateString()
      
      days.push(
        <div
          key={day}
          className={`h-24 border border-gray-200 p-1 cursor-pointer hover:bg-gray-50 ${
            isToday ? 'bg-blue-50 border-blue-300' : ''
          } ${isSelected ? 'bg-blue-100 border-blue-400' : ''}`}
          onClick={() => setSelectedDate(date)}
        >
          <div className={`text-sm font-medium ${isToday ? 'text-blue-600' : 'text-gray-900'}`}>
            {day}
          </div>
          <div className="space-y-1 mt-1">
            {dayEvents.slice(0, 2).map(event => (
              <div
                key={event.id}
                className={`text-xs px-1 py-0.5 rounded truncate ${getTypeColor(event.type)}`}
                title={event.title}
              >
                {event.time} - {event.equipment}
              </div>
            ))}
            {dayEvents.length > 2 && (
              <div className="text-xs text-gray-500">
                +{dayEvents.length - 2} mais
              </div>
            )}
          </div>
        </div>
      )
    }
    
    return days
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white shadow-sm border-b rounded-lg">
          <div className="px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Link href="/agendamentos">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Voltar para Agendamentos
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Calendário de Agendamentos</h1>
                <p className="text-gray-600 mt-1">Visualize e gerencie seus agendamentos de manutenção</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Dialog open={showFiltersModal} onOpenChange={setShowFiltersModal}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    Filtros
                    {hasActiveFilters && (
                      <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                        !
                      </Badge>
                    )}
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Filtros de Agendamentos</DialogTitle>
                    <DialogDescription>
                      Configure os filtros para visualizar agendamentos específicos
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    {/* Filtro por Status */}
                    <div className="grid gap-2">
                      <Label>Status</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { value: 'agendado', label: 'Agendado' },
                          { value: 'em_andamento', label: 'Em Andamento' },
                          { value: 'concluido', label: 'Concluído' },
                          { value: 'cancelado', label: 'Cancelado' }
                        ].map(status => (
                          <label key={status.value} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={filters.status.includes(status.value)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setFilters(prev => ({ 
                                    ...prev, 
                                    status: [...prev.status, status.value] 
                                  }))
                                } else {
                                  setFilters(prev => ({ 
                                    ...prev, 
                                    status: prev.status.filter(s => s !== status.value) 
                                  }))
                                }
                              }}
                              className="rounded border-gray-300"
                            />
                            <span className="text-sm">{status.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Filtro por Tipo */}
                    <div className="grid gap-2">
                      <Label>Tipo de Manutenção</Label>
                      <div className="grid grid-cols-1 gap-2">
                        {[
                          { value: 'preventiva', label: 'Preventiva' },
                          { value: 'corretiva', label: 'Corretiva' },
                          { value: 'preditiva', label: 'Preditiva' }
                        ].map(type => (
                          <label key={type.value} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={filters.type.includes(type.value)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setFilters(prev => ({ 
                                    ...prev, 
                                    type: [...prev.type, type.value] 
                                  }))
                                } else {
                                  setFilters(prev => ({ 
                                    ...prev, 
                                    type: prev.type.filter(t => t !== type.value) 
                                  }))
                                }
                              }}
                              className="rounded border-gray-300"
                            />
                            <span className="text-sm">{type.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Filtro por Prioridade */}
                    <div className="grid gap-2">
                      <Label>Prioridade</Label>
                      <div className="grid grid-cols-1 gap-2">
                        {[
                          { value: 'alta', label: 'Alta' },
                          { value: 'media', label: 'Média' },
                          { value: 'baixa', label: 'Baixa' }
                        ].map(priority => (
                          <label key={priority.value} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={filters.priority.includes(priority.value)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setFilters(prev => ({ 
                                    ...prev, 
                                    priority: [...prev.priority, priority.value] 
                                  }))
                                } else {
                                  setFilters(prev => ({ 
                                    ...prev, 
                                    priority: prev.priority.filter(p => p !== priority.value) 
                                  }))
                                }
                              }}
                              className="rounded border-gray-300"
                            />
                            <span className="text-sm">{priority.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Filtro por Data */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="dateFrom">Data Inicial</Label>
                        <DatePicker
                          id="dateFrom"
                          value={filters.dateFrom}
                          onChange={(date) => setFilters(prev => ({ ...prev, dateFrom: date }))}
                          placeholder="Selecione a data inicial"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="dateTo">Data Final</Label>
                        <DatePicker
                          id="dateTo"
                          value={filters.dateTo}
                          onChange={(date) => setFilters(prev => ({ ...prev, dateTo: date }))}
                          placeholder="Selecione a data final"
                        />
                      </div>
                    </div>

                    {/* Botões de ação */}
                    <div className="flex justify-between pt-4">
                      <Button variant="outline" onClick={clearFilters}>
                        Limpar Filtros
                      </Button>
                      <Button onClick={() => setShowFiltersModal(false)}>
                        Aplicar Filtros
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button 
                variant="outline" 
                className="flex items-center gap-2"
                onClick={exportData}
                disabled={events.length === 0}
              >
                <Download className="h-4 w-4" />
                Exportar
              </Button>
              <Button 
                className="flex items-center gap-2"
                onClick={() => router.push('/agendamentos/novo')}
              >
                <Plus className="h-4 w-4" />
                Novo Agendamento
              </Button>
            </div>
          </div>
          </div>
        </div>

        {/* Calendar */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-lg font-semibold">
                  {currentDate.toLocaleDateString('pt-BR', { 
                    month: 'long', 
                    year: 'numeric' 
                  })}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigateMonth('prev')}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentDate(new Date())}
                  >
                    Hoje
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigateMonth('next')}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Cabeçalho dos dias da semana */}
                <div className="grid grid-cols-7 border-b border-gray-200">
                  {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                    <div key={day} className="p-3 text-center text-sm font-medium text-gray-500 border-r border-gray-200 last:border-r-0">
                      {day}
                    </div>
                  ))}
                </div>
                {/* Grid do calendário */}
                <div className="grid grid-cols-7">
                  {renderCalendarGrid()}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar com detalhes */}
          <div className="space-y-6">
            {/* Legenda */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Legenda</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-blue-100 border border-blue-300"></div>
                  <span className="text-xs">Preventiva</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-red-100 border border-red-300"></div>
                  <span className="text-xs">Corretiva</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-purple-100 border border-purple-300"></div>
                  <span className="text-xs">Preditiva</span>
                </div>
              </CardContent>
            </Card>

            {/* Eventos do dia selecionado */}
            {selectedDate && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">
                    {selectedDate.toLocaleDateString('pt-BR', { 
                      weekday: 'long', 
                      day: 'numeric', 
                      month: 'long' 
                    })}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {getEventsForDate(selectedDate).length === 0 ? (
                    <p className="text-sm text-gray-500">Nenhum agendamento para este dia</p>
                  ) : (
                    <div className="space-y-3">
                      {getEventsForDate(selectedDate).map(event => (
                        <div key={event.id} className="p-3 border rounded-lg hover:bg-gray-50">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium text-sm">{event.title}</h4>
                            <Badge className={getStatusColor(event.status)}>
                              {event.status}
                            </Badge>
                          </div>
                          <div className="space-y-1 text-xs text-gray-600">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{event.time}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Wrench className="h-3 w-3" />
                              <span>{event.equipment}</span>
                            </div>
                            {event.responsible && (
                              <div className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                <span>{event.responsible}</span>
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2 mt-2">
                            <Badge className={getTypeColor(event.type)}>
                              {event.type}
                            </Badge>
                            <Badge className={getPriorityColor(event.priority)}>
                              {event.priority}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Próximos Agendamentos */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Próximos Agendamentos
                  {hasActiveFilters && (
                    <Badge variant="secondary" className="ml-2">
                      Filtrado
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(hasActiveFilters ? filteredEvents : events).slice(0, 5).length === 0 ? (
                  <p className="text-sm text-gray-500">Nenhum agendamento próximo</p>
                ) : (
                  <div className="space-y-3">
                    {(hasActiveFilters ? filteredEvents : events).slice(0, 5).map(event => (
                      <div key={event.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                        <div className="flex-1">
                          <p className="text-sm font-medium">{event.title}</p>
                          <p className="text-xs text-gray-500">
                            {event.date.toLocaleDateString('pt-BR')} às {event.time}
                          </p>
                        </div>
                        <Badge className={getPriorityColor(event.priority)}>
                          {event.priority}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}