"use client"

import React from 'react'

console.log('🧪 [TEST SIMPLE EQUIPMENT] Module loaded at:', new Date().toISOString())

export function TestSimpleEquipment() {
  console.log('🧪 [TEST SIMPLE EQUIPMENT] Component rendered')
  
  return (
    <div className="p-4 border border-red-500 bg-red-50">
      <h3 className="text-red-600 font-bold">TEST COMPONENT</h3>
      <p>Se você vê isso, o componente está funcionando</p>
    </div>
  )
}