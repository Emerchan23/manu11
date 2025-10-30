"use client"

import React, { useState, useEffect } from 'react'
import { ChevronDown, Search } from 'lucide-react'

interface Company {
  id: number
  name: string
  cnpj?: string
  email?: string
  phone?: string
}

interface SimpleCompanySelectorProps {
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
}

// Log global para verificar se o arquivo está sendo carregado
console.log('🚀 [SIMPLE COMPANY SELECTOR] Module loaded at:', new Date().toISOString())
console.log('🚀 [SIMPLE COMPANY SELECTOR] Component file loaded successfully!')

export function SimpleCompanySelector({ 
  value, 
  onValueChange, 
  placeholder = "Selecione uma empresa" 
}: SimpleCompanySelectorProps) {
  console.log('🚀 [SIMPLE COMPANY SELECTOR] Component initialized with props:', { value, placeholder })
  console.log('🚀 [SIMPLE COMPANY SELECTOR] Component is rendering!')
  
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [companies, setCompanies] = useState<Company[]>([])
  const [filteredCompanies, setFilteredCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null)

  // Fetch companies data
  useEffect(() => {
    const fetchCompanies = async () => {
      console.log('🔄 [SIMPLE COMPANY SELECTOR] Starting companies fetch...')
      setLoading(true)
      try {
        console.log('🌐 [SIMPLE COMPANY SELECTOR] Calling /api/companies...')
        const response = await fetch('/api/companies')
        const data = await response.json()
        console.log('📊 [SIMPLE COMPANY SELECTOR] Raw API Response:', data)
        console.log('📊 [SIMPLE COMPANY SELECTOR] Companies count:', data.companies?.length || 0)
        
        if (data.success && Array.isArray(data.companies)) {
          console.log('✅ [SIMPLE COMPANY SELECTOR] Setting companies data:', data.companies)
          data.companies.forEach((company: Company, index: number) => {
            console.log(`📋 [SIMPLE COMPANY SELECTOR] Company ${index + 1}:`, {
              id: company.id,
              name: company.name,
              cnpj: company.cnpj,
              email: company.email,
              phone: company.phone
            })
          })
          setCompanies(data.companies)
          setFilteredCompanies(data.companies)
        } else {
          console.error('❌ [SIMPLE COMPANY SELECTOR] Invalid API response format:', data)
        }
      } catch (error) {
        console.error('❌ [SIMPLE COMPANY SELECTOR] Error fetching companies:', error)
      } finally {
        setLoading(false)
        console.log('✅ [SIMPLE COMPANY SELECTOR] Companies fetch completed')
      }
    }

    fetchCompanies()
  }, [])

  // Sync value prop with selectedCompany
  useEffect(() => {
    console.log('🔄 [SIMPLE COMPANY SELECTOR] Syncing value prop with selectedCompany')
    console.log('🔄 [SIMPLE COMPANY SELECTOR] Current value prop:', value)
    console.log('🔄 [SIMPLE COMPANY SELECTOR] Companies loaded:', companies.length > 0)
    console.log('🔄 [SIMPLE COMPANY SELECTOR] Current selectedCompany:', selectedCompany)
    
    if (value && companies.length > 0) {
      const foundCompany = companies.find(company => company.id.toString() === value.toString())
      console.log('🔍 [SIMPLE COMPANY SELECTOR] Looking for company with ID:', value)
      console.log('🔍 [SIMPLE COMPANY SELECTOR] Found company:', foundCompany)
      
      if (foundCompany && (!selectedCompany || selectedCompany.id !== foundCompany.id)) {
        console.log('✅ [SIMPLE COMPANY SELECTOR] Setting selectedCompany:', foundCompany)
        setSelectedCompany(foundCompany)
      }
    } else if (!value && selectedCompany) {
      console.log('🔄 [SIMPLE COMPANY SELECTOR] Clearing selectedCompany (value is empty)')
      setSelectedCompany(null)
    }
  }, [value, companies, selectedCompany])

  // Filter companies based on search term
  useEffect(() => {
    console.log('🔍 [SIMPLE COMPANY SELECTOR] Filter effect triggered')
    console.log('🔍 [SIMPLE COMPANY SELECTOR] Search term:', `"${searchTerm}"`)
    console.log('🔍 [SIMPLE COMPANY SELECTOR] Total companies available:', companies.length)
    
    if (!searchTerm.trim()) {
      console.log('🔍 [SIMPLE COMPANY SELECTOR] No search term - showing all companies')
      setFilteredCompanies(companies)
      return
    }

    const searchTermLower = searchTerm.toLowerCase().trim()
    console.log('🔍 [SIMPLE COMPANY SELECTOR] Normalized search term:', `"${searchTermLower}"`)

    const filtered = companies.filter((company) => {
      const nameMatch = company.name.toLowerCase().includes(searchTermLower)
      const cnpjMatch = company.cnpj?.toLowerCase().includes(searchTermLower)
      const emailMatch = company.email?.toLowerCase().includes(searchTermLower)
      
      const matches = nameMatch || cnpjMatch || emailMatch
      
      console.log(`🔍 [SIMPLE COMPANY SELECTOR] Testing company "${company.name}" (${company.cnpj}):`, {
        nameMatch,
        cnpjMatch,
        emailMatch,
        finalResult: matches ? '✅ MATCH' : '❌ NO MATCH'
      })
      
      return matches
    })

    console.log(`🎯 [SIMPLE COMPANY SELECTOR] Filter result: ${filtered.length} companies found`)
    filtered.forEach((company, index) => {
      console.log(`🎯 [SIMPLE COMPANY SELECTOR] Result ${index + 1}: "${company.name}" - ${company.cnpj}`)
    })

    setFilteredCompanies(filtered)
  }, [searchTerm, companies])

  // Handle company selection
  const handleSelect = (company: Company) => {
    console.log('✅ [SIMPLE COMPANY SELECTOR] Company selected:', company)
    setSelectedCompany(company)
    setIsOpen(false)
    setSearchTerm('')
    onValueChange?.(company.id.toString())
  }

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    console.log('📝 [SIMPLE COMPANY SELECTOR] Search input changed:', `"${newValue}"`)
    setSearchTerm(newValue)
  }

  if (loading) {
    return (
      <div className="w-full p-3 border border-gray-300 rounded-md bg-gray-50">
        Carregando empresas...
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
        <span className={selectedCompany ? "text-black" : "text-gray-500"}>
          {selectedCompany 
            ? `${selectedCompany.name}${selectedCompany.cnpj ? ` - ${selectedCompany.cnpj}` : ''}`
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
                placeholder="Digite o nome da empresa ou CNPJ..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>
            {searchTerm && (
              <div className="text-xs text-gray-500 mt-1 px-1">
                {filteredCompanies.length} empresa{filteredCompanies.length !== 1 ? 's' : ''} encontrada{filteredCompanies.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>

          {/* Companies list */}
          <div className="max-h-48 overflow-y-auto">
            {filteredCompanies.length === 0 ? (
              <div className="p-4 text-gray-500 text-center">
                {searchTerm ? (
                  <div>
                    <div className="text-sm font-medium">Nenhuma empresa encontrada</div>
                    <div className="text-xs mt-1">
                      Tente buscar por: nome da empresa ou CNPJ
                    </div>
                  </div>
                ) : (
                  'Nenhuma empresa disponível'
                )}
              </div>
            ) : (
              filteredCompanies.map((company) => (
                <div
                  key={company.id}
                  className="p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                  onClick={() => handleSelect(company)}
                >
                  <div className="font-medium text-black">{company.name}</div>
                  <div className="text-sm text-gray-600">
                    {company.cnpj && (
                      <span>CNPJ: {company.cnpj}</span>
                    )}
                    {company.email && (
                      <span className={company.cnpj ? "ml-2 text-gray-500" : ""}>
                        {company.cnpj ? "• " : ""}E-mail: {company.email}
                      </span>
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