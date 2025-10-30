"use client"

import React, { useState, useEffect } from 'react'
import { ChevronDown, Search } from 'lucide-react'

interface Equipment {
  id: number
  name: string
  patrimonio_number: string
  serial_number?: string
  model?: string
  manufacturer?: string
}

interface SimpleEquipmentSelectorProps {
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
}

// Log global para verificar se o arquivo está sendo carregado
console.log('🚀 [SIMPLE EQUIPMENT SELECTOR] Module loaded at:', new Date().toISOString())

export function SimpleEquipmentSelector({ 
  value, 
  onValueChange, 
  placeholder = "Selecione um equipamento" 
}: SimpleEquipmentSelectorProps) {
  console.log('🚀 [SIMPLE EQUIPMENT SELECTOR] Component initialized with props:', { value, placeholder })
  console.log('🚀 [SIMPLE EQUIPMENT SELECTOR] Component is rendering!')
  
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [filteredEquipment, setFilteredEquipment] = useState<Equipment[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null)

  // Fetch equipment data
  useEffect(() => {
    const fetchEquipment = async () => {
      console.log('🔄 [SIMPLE EQUIPMENT SELECTOR] Starting equipment fetch...')
      setLoading(true)
      try {
        console.log('🌐 [SIMPLE EQUIPMENT SELECTOR] Calling /api/equipment...')
        const response = await fetch('/api/equipment')
        const data = await response.json()
        console.log('📊 [SIMPLE EQUIPMENT SELECTOR] Raw API Response:', data)
        console.log('📊 [SIMPLE EQUIPMENT SELECTOR] Equipment count:', data.data?.length || 0)
        
        if (data.success && Array.isArray(data.data)) {
          console.log('✅ [SIMPLE EQUIPMENT SELECTOR] Setting equipment data:', data.data)
          data.data.forEach((eq: Equipment, index: number) => {
            console.log(`📋 [SIMPLE EQUIPMENT SELECTOR] Equipment ${index + 1}:`, {
              id: eq.id,
              name: eq.name,
              patrimonio_number: eq.patrimonio_number,
              serial_number: eq.serial_number,
              model: eq.model,
              manufacturer: eq.manufacturer
            })
          })
          setEquipment(data.data)
          setFilteredEquipment(data.data)
        } else {
          console.error('❌ [SIMPLE EQUIPMENT SELECTOR] Invalid API response format:', data)
        }
      } catch (error) {
        console.error('❌ [SIMPLE EQUIPMENT SELECTOR] Error fetching equipment:', error)
      } finally {
        setLoading(false)
        console.log('✅ [SIMPLE EQUIPMENT SELECTOR] Equipment fetch completed')
      }
    }

    fetchEquipment()
  }, [])

  // Sync value prop with selectedEquipment
  useEffect(() => {
    console.log('🔄 [SIMPLE EQUIPMENT SELECTOR] Syncing value prop with selectedEquipment')
    console.log('🔄 [SIMPLE EQUIPMENT SELECTOR] Current value prop:', value)
    console.log('🔄 [SIMPLE EQUIPMENT SELECTOR] Equipment loaded:', equipment.length > 0)
    console.log('🔄 [SIMPLE EQUIPMENT SELECTOR] Current selectedEquipment:', selectedEquipment)
    
    if (value && equipment.length > 0) {
      const foundEquipment = equipment.find(eq => eq.id.toString() === value.toString())
      console.log('🔍 [SIMPLE EQUIPMENT SELECTOR] Looking for equipment with ID:', value)
      console.log('🔍 [SIMPLE EQUIPMENT SELECTOR] Found equipment:', foundEquipment)
      
      if (foundEquipment && (!selectedEquipment || selectedEquipment.id !== foundEquipment.id)) {
        console.log('✅ [SIMPLE EQUIPMENT SELECTOR] Setting selectedEquipment:', foundEquipment)
        setSelectedEquipment(foundEquipment)
      }
    } else if (!value && selectedEquipment) {
      console.log('🔄 [SIMPLE EQUIPMENT SELECTOR] Clearing selectedEquipment (value is empty)')
      setSelectedEquipment(null)
    }
  }, [value, equipment, selectedEquipment])

  // Filter equipment based on search term
  useEffect(() => {
    console.log('🔍 [SIMPLE EQUIPMENT SELECTOR] Filter effect triggered')
    console.log('🔍 [SIMPLE EQUIPMENT SELECTOR] Search term:', `"${searchTerm}"`)
    console.log('🔍 [SIMPLE EQUIPMENT SELECTOR] Total equipment available:', equipment.length)
    
    if (!searchTerm.trim()) {
      console.log('🔍 [SIMPLE EQUIPMENT SELECTOR] No search term - showing all equipment')
      setFilteredEquipment(equipment)
      return
    }

    const searchTermLower = searchTerm.toLowerCase().trim()
    console.log('🔍 [SIMPLE EQUIPMENT SELECTOR] Normalized search term:', `"${searchTermLower}"`)

    const filtered = equipment.filter((eq) => {
      const nameMatch = eq.name.toLowerCase().includes(searchTermLower)
      const patrimonioMatch = eq.patrimonio_number?.toLowerCase().includes(searchTermLower)
      const serialMatch = eq.serial_number?.toLowerCase().includes(searchTermLower)
      const modelMatch = eq.model?.toLowerCase().includes(searchTermLower)
      const manufacturerMatch = eq.manufacturer?.toLowerCase().includes(searchTermLower)
      
      const matches = nameMatch || patrimonioMatch || serialMatch || modelMatch || manufacturerMatch
      
      console.log(`🔍 [SIMPLE EQUIPMENT SELECTOR] Testing equipment "${eq.name}" (${eq.patrimonio_number}):`, {
        nameMatch,
        patrimonioMatch,
        serialMatch,
        modelMatch,
        manufacturerMatch,
        finalResult: matches ? '✅ MATCH' : '❌ NO MATCH'
      })
      
      return matches
    })

    console.log(`🎯 [SIMPLE EQUIPMENT SELECTOR] Filter result: ${filtered.length} equipment found`)
    filtered.forEach((eq, index) => {
      console.log(`🎯 [SIMPLE EQUIPMENT SELECTOR] Result ${index + 1}: "${eq.name}" - ${eq.patrimonio_number}`)
    })

    setFilteredEquipment(filtered)
  }, [searchTerm, equipment])

  // Handle equipment selection
  const handleSelect = (eq: Equipment) => {
    console.log('✅ [SIMPLE EQUIPMENT SELECTOR] Equipment selected:', eq)
    setSelectedEquipment(eq)
    setIsOpen(false)
    setSearchTerm('')
    onValueChange?.(eq.id.toString())
  }

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    console.log('📝 [SIMPLE EQUIPMENT SELECTOR] Search input changed:', `"${newValue}"`)
    setSearchTerm(newValue)
  }

  if (loading) {
    return (
      <div className="w-full p-3 border border-gray-300 rounded-md bg-gray-50">
        Carregando equipamentos...
      </div>
    )
  }

  return (
    <div className="relative w-full">
      {/* Main button/input */}
      <div
        className="w-full p-3 border border-gray-300 rounded-md bg-white cursor-pointer flex items-center justify-between"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={selectedEquipment ? "text-black" : "text-gray-500"}>
          {selectedEquipment 
            ? `${selectedEquipment.name} - ${selectedEquipment.patrimonio_number}`
            : placeholder
          }</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-hidden">
          {/* Search input */}
          <div className="p-2 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Digite o número do patrimônio, nome ou serial..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>
            {searchTerm && (
              <div className="text-xs text-gray-500 mt-1 px-1">
                {filteredEquipment.length} equipamento{filteredEquipment.length !== 1 ? 's' : ''} encontrado{filteredEquipment.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>

          {/* Equipment list */}
          <div className="max-h-48 overflow-y-auto">
            {filteredEquipment.length === 0 ? (
              <div className="p-4 text-gray-500 text-center">
                {searchTerm ? (
                  <div>
                    <div className="text-sm font-medium">Nenhum equipamento encontrado</div>
                    <div className="text-xs mt-1">
                      Tente buscar por: nome, patrimônio, serial ou modelo
                    </div>
                  </div>
                ) : (
                  'Nenhum equipamento disponível'
                )}
              </div>
            ) : (
              filteredEquipment.map((eq) => (
                <div
                  key={eq.id}
                  className="p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                  onClick={() => handleSelect(eq)}
                >
                  <div className="font-medium text-black">{eq.name}</div>
                  <div className="text-sm text-gray-600">
                    Patrimônio: {eq.patrimonio_number}
                    {eq.serial_number && (
                      <span className="ml-2 text-gray-500">• Serial: {eq.serial_number}</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}