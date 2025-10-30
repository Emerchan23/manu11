'use client'

import { SimpleCompanySelector } from '@/components/ui/simple-company-selector'
import { MainLayout } from '@/components/layout/main-layout'
import { useState } from 'react'

export default function TestCompanySelectorPage() {
  const [selectedCompany, setSelectedCompany] = useState('')

  return (
    <MainLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Teste do SimpleCompanySelector</h1>
        <div className="max-w-md">
          <label className="block text-sm font-medium mb-2">
            Empresa de Teste
          </label>
          <SimpleCompanySelector
            value={selectedCompany}
            onValueChange={setSelectedCompany}
            placeholder="Selecione uma empresa para teste"
          />
          {selectedCompany && (
            <p className="mt-2 text-sm text-gray-600">
              Empresa selecionada: {selectedCompany}
            </p>
          )}
        </div>
      </div>
    </MainLayout>
  )
}