"use client"

import React, { useState, useEffect } from 'react'
import { ChevronDown, Search } from 'lucide-react'

interface Equipment {
  id: number
  name: string
  patrimonio: string
}

interface SimpleEquipmentSelectorProps {
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
}

export function SimpleEquipmentSelector({ 
  value, 
  onValueChange, 
  placeholder = "Selecione um equipamento" 
}: SimpleEquipmentSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [filteredEquipment, setFilteredEquipment] = useState<Equipment[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null)

  // Fetch equipment data
  useEffect(() => {
    const fetchEquipment = async () => {
      try {
        console.log('🔄 SIMPLE SELECTOR: Fetching equipment data...')
        const response = await fetch('/api/equipment')
        const data = await response.json()
        
        console.log('📦 SIMPLE SELECTOR: Raw API response:', data)
        
        if (data.success && Array.isArray(data.data)) {
          setEquipment(data.data)
          setFilteredEquipment(data.data)
          console.log('✅ SIMPLE SELECTOR: Equipment loaded successfully:', data.data.length, 'items')
          
          // Log each equipment for debugging
          data.data.forEach((eq: Equipment, index: number) => {
            console.log(`📋 SIMPLE SELECTOR: Equipment ${index + 1}:`, {
              id: eq.id,
              name: eq.name,
              patrimonio: eq.patrimonio
            })
          })
        } else {
          console.error('❌ SIMPLE SELECTOR: Invalid API response format:', data)
        }
      } catch (error) {
        console.error('❌ SIMPLE SELECTOR: Error fetching equipment:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchEquipment()
  }, [])

  // Filter equipment based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredEquipment(equipment)
      console.log('🔍 SIMPLE SELECTOR: No search term, showing all equipment:', equipment.length)
      return
    }

    const term = searchTerm.toLowerCase().trim()
    console.log('🔍 SIMPLE SELECTOR: Searching for:', term)

    const filtered = equipment.filter(eq => {
      const nameMatch = eq.name.toLowerCase().includes(term)
      const patrimonioMatch = eq.patrimonio.toLowerCase().includes(term)
      const matches = nameMatch || patrimonioMatch
      
      console.log(`🔍 SIMPLE SELECTOR: Testing equipment "${eq.name}" (${eq.patrimonio}):`, {
        searchTerm: term,
        nameMatch,
        patrimonioMatch,
        matches
      })
      
      return matches
    })

    console.log('🔍 SIMPLE SELECTOR: Search results:', filtered.length, 'items found')
    filtered.forEach((eq, index) => {
      console.log(`✅ SIMPLE SELECTOR: Match ${index + 1}:`, {
        id: eq.id,
        name: eq.name,
        patrimonio: eq.patrimonio
      })
    })

    setFilteredEquipment(filtered)
  }, [searchTerm, equipment])

  // Handle equipment selection
  const handleSelect = (eq: Equipment) => {
    console.log('✅ SIMPLE SELECTOR: Equipment selected:', eq)
    setSelectedEquipment(eq)
    setIsOpen(false)
    setSearchTerm('')
    onValueChange?.(eq.id.toString())
  }

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    console.log('🔍 SIMPLE SELECTOR: Search term changed to:', newValue)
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
            ? `${selectedEquipment.name} - ${selectedEquipment.patrimonio}`
            : placeholder
          }
        </span>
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
                placeholder="Buscar por nome ou patrimônio..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>
          </div>

          {/* Equipment list */}
          <div className="max-h-48 overflow-y-auto">
            {filteredEquipment.length === 0 ? (
              <div className="p-3 text-gray-500 text-center">
                {searchTerm ? 'Nenhum equipamento encontrado' : 'Nenhum equipamento disponível'}
              </div>
            ) : (
              filteredEquipment.map((eq) => (
                <div
                  key={eq.id}
                  className="p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                  onClick={() => handleSelect(eq)}
                >
                  <div className="font-medium text-black">{eq.name}</div>
                  <div className="text-sm text-gray-600">Patrimônio: {eq.patrimonio}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}