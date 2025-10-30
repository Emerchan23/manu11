"use client"

import React, { useState, useEffect } from 'react'
import { ChevronDown, Search } from 'lucide-react'

interface User {
  id: number
  name: string
  email?: string
  role?: string
}

interface SimpleUserSelectorProps {
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
}

// Log global para verificar se o arquivo está sendo carregado
console.log('🚀 [SIMPLE USER SELECTOR] Module loaded at:', new Date().toISOString())

export function SimpleUserSelector({ 
  value, 
  onValueChange, 
  placeholder = "Selecione um responsável" 
}: SimpleUserSelectorProps) {
  console.log('🚀 [SIMPLE USER SELECTOR] Component initialized with props:', { value, placeholder })
  console.log('🚀 [SIMPLE USER SELECTOR] Component is rendering!')
  
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  // Fetch users data
  useEffect(() => {
    const fetchUsers = async () => {
      console.log('🔄 [SIMPLE USER SELECTOR] Starting users fetch...')
      setLoading(true)
      try {
        console.log('🌐 [SIMPLE USER SELECTOR] Calling /api/users...')
        const response = await fetch('/api/users')
        const data = await response.json()
        console.log('📊 [SIMPLE USER SELECTOR] Raw API Response:', data)
        console.log('📊 [SIMPLE USER SELECTOR] Users count:', Array.isArray(data) ? data.length : 0)
        
        if (Array.isArray(data)) {
          setUsers(data)
          setFilteredUsers(data)
          console.log('✅ [SIMPLE USER SELECTOR] Users loaded successfully:', data.length)
        } else {
          console.error('❌ [SIMPLE USER SELECTOR] Invalid API response format:', data)
          setUsers([])
          setFilteredUsers([])
        }
      } catch (error) {
        console.error('❌ [SIMPLE USER SELECTOR] Error fetching users:', error)
        setUsers([])
        setFilteredUsers([])
      } finally {
        setLoading(false)
        console.log('🏁 [SIMPLE USER SELECTOR] Fetch completed')
      }
    }

    fetchUsers()
  }, [])

  // Update selected user when value changes
  useEffect(() => {
    if (value && users.length > 0) {
      const user = users.find(u => u.id.toString() === value)
      setSelectedUser(user || null)
      console.log('🔍 [SIMPLE USER SELECTOR] Selected user updated:', user)
    } else {
      setSelectedUser(null)
    }
  }, [value, users])

  // Filter users based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users)
    } else {
      const filtered = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (user.role && user.role.toLowerCase().includes(searchTerm.toLowerCase()))
      )
      setFilteredUsers(filtered)
      console.log('🔍 [SIMPLE USER SELECTOR] Filtered users:', filtered.length, 'of', users.length)
    }
  }, [searchTerm, users])

  const handleSelect = (user: User) => {
    console.log('👆 [SIMPLE USER SELECTOR] User selected:', user)
    setSelectedUser(user)
    setIsOpen(false)
    setSearchTerm('')
    if (onValueChange) {
      onValueChange(user.id.toString())
    }
  }

  const handleClear = () => {
    console.log('🗑️ [SIMPLE USER SELECTOR] Selection cleared')
    setSelectedUser(null)
    setSearchTerm('')
    if (onValueChange) {
      onValueChange('')
    }
  }

  return (
    <div className="relative">
      <div
        className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={selectedUser ? "text-foreground" : "text-muted-foreground"}>
          {selectedUser ? selectedUser.name : placeholder}
        </span>
        <ChevronDown className="h-4 w-4 opacity-50" />
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-popover border border-border rounded-md shadow-md">
          <div className="p-2 border-b border-border">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar por nome, email ou função..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                autoFocus
              />
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto">
            {loading ? (
              <div className="p-3 text-sm text-muted-foreground text-center">
                Carregando usuários...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-3 text-sm text-muted-foreground text-center">
                {searchTerm ? 'Nenhum usuário encontrado' : 'Nenhum usuário disponível'}
              </div>
            ) : (
              <>
                {/* Opção "Nenhum responsável" */}
                <div
                  className="px-3 py-2 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground border-b border-border"
                  onClick={handleClear}
                >
                  <div className="font-medium text-muted-foreground">
                    Nenhum responsável
                  </div>
                </div>
                
                {filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    className="px-3 py-2 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground"
                    onClick={() => handleSelect(user)}
                  >
                    <div className="font-medium">{user.name}</div>
                    {user.email && (
                      <div className="text-xs text-muted-foreground">{user.email}</div>
                    )}
                    {user.role && (
                      <div className="text-xs text-muted-foreground">{user.role}</div>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}