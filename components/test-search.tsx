"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"

interface Equipment {
  id: number
  name: string
  patrimonio_number: string
  patrimony: string
  serial_number: string
}

interface TestSearchProps {
  equipments: Equipment[]
}

export function TestSearch({ equipments }: TestSearchProps) {
  const [searchTerm, setSearchTerm] = useState("")

  // Log simples na montagem
  useEffect(() => {
    console.log("🧪 TEST SEARCH MONTADO!")
    console.log("🧪 Equipamentos:", equipments)
  }, [])

  // Log quando equipments mudam
  useEffect(() => {
    console.log("🧪 EQUIPMENTS MUDARAM:", equipments?.length || 0)
    if (equipments && equipments.length > 0) {
      console.log("🧪 PRIMEIRO:", equipments[0])
    }
  }, [equipments])

  // Log quando searchTerm muda
  useEffect(() => {
    console.log("🧪 BUSCA:", searchTerm)
    
    if (!equipments || equipments.length === 0) {
      console.log("🧪 SEM EQUIPAMENTOS")
      return
    }

    const filtered = equipments.filter(equipment => {
      const search = searchTerm.toLowerCase()
      const name = equipment.name?.toLowerCase() || ""
      const patrimonioNumber = equipment.patrimonio_number?.toLowerCase() || ""
      const patrimony = equipment.patrimony?.toLowerCase() || ""
      const serialNumber = equipment.serial_number?.toLowerCase() || ""
      
      const matches = name.includes(search) || 
                     patrimonioNumber.includes(search) ||
                     patrimony.includes(search) ||
                     serialNumber.includes(search)
      
      if (search === "32") {
        console.log(`🧪 TESTE 32 - ${equipment.id}:`, {
          name, patrimonioNumber, patrimony, serialNumber, matches
        })
      }
      
      return matches
    })

    console.log("🧪 FILTRADOS:", filtered.length)
  }, [searchTerm, equipments])

  const filteredEquipments = equipments.filter(equipment => {
    if (!searchTerm.trim()) return true
    
    const search = searchTerm.toLowerCase()
    const name = equipment.name?.toLowerCase() || ""
    const patrimonioNumber = equipment.patrimonio_number?.toLowerCase() || ""
    const patrimony = equipment.patrimony?.toLowerCase() || ""
    const serialNumber = equipment.serial_number?.toLowerCase() || ""
    
    return name.includes(search) || 
           patrimonioNumber.includes(search) ||
           patrimony.includes(search) ||
           serialNumber.includes(search)
  })

  return (
    <div className="space-y-2">
      <Input
        type="text"
        placeholder="Digite para buscar equipamento..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="w-full"
      />
      
      <div className="text-sm text-gray-600">
        Encontrados: {filteredEquipments.length} de {equipments.length} equipamentos
      </div>
      
      <div className="max-h-32 overflow-y-auto space-y-1">
        {filteredEquipments.map(equipment => (
          <div key={equipment.id} className="text-xs p-2 bg-gray-50 rounded">
            <strong>{equipment.name} - {equipment.patrimonio_number}</strong>
            <br />
            <span className="text-gray-500">
              Patrimônio: {equipment.patrimony} | Serial: {equipment.serial_number}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}