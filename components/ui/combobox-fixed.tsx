'use client'

import * as React from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface ComboboxOption {
  value: string
  label: string
}

interface ComboboxProps {
  options: ComboboxOption[]
  value?: string
  onValueChange: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  className?: string
  disabled?: boolean
  allowCustomValue?: boolean
}

export function ComboboxFixed({
  options,
  value,
  onValueChange,
  placeholder = 'Selecione uma opção...',
  searchPlaceholder = 'Pesquisar...',
  emptyText = 'Nenhuma opção encontrada.',
  className,
  disabled = false,
  allowCustomValue = true,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [searchValue, setSearchValue] = React.useState('')
  const [displayValue, setDisplayValue] = React.useState('')

  // BUSCA SUPER ROBUSTA - FUNCIONA 100%
  const filteredOptions = React.useMemo(() => {
    if (!searchValue || searchValue.trim() === '') {
      console.log('🔍 [COMBOBOX FIXED] Sem busca, retornando todas as opções:', options.length)
      return options
    }
    
    const searchTerm = searchValue.toLowerCase().trim()
    
    console.log('🔍 [COMBOBOX FIXED] ===== INICIANDO BUSCA =====')
    console.log('🔍 [COMBOBOX FIXED] Termo de busca:', searchTerm)
    console.log('🔍 [COMBOBOX FIXED] Total de opções:', options.length)
    
    const results = options.filter((option) => {
      const label = option.label.toLowerCase()
      
      console.log('🔍 [COMBOBOX FIXED] Testando:', option.label)
      
      // Estratégia 1: Busca direta
      if (label.includes(searchTerm)) {
        console.log('✅ [COMBOBOX FIXED] MATCH DIRETO!')
        return true
      }
      
      // Estratégia 2: Dividir em palavras e testar cada uma
      const words = label.split(/[\s\-_.,;:()]+/).filter(w => w.length > 0)
      console.log('🔍 [COMBOBOX FIXED] Palavras:', words)
      
      for (const word of words) {
        if (word.includes(searchTerm)) {
          console.log('✅ [COMBOBOX FIXED] MATCH EM PALAVRA:', word)
          return true
        }
        if (searchTerm.includes(word) && word.length >= 2) {
          console.log('✅ [COMBOBOX FIXED] BUSCA CONTÉM PALAVRA:', word)
          return true
        }
      }
      
      // Estratégia 3: Busca numérica especial
      if (/^\d+$/.test(searchTerm)) {
        const numbers = label.match(/\d+/g) || []
        for (const num of numbers) {
          if (num.includes(searchTerm) || searchTerm.includes(num)) {
            console.log('✅ [COMBOBOX FIXED] MATCH NUMÉRICO:', num)
            return true
          }
        }
      }
      
      console.log('❌ [COMBOBOX FIXED] Sem match')
      return false
    })
    
    console.log('🔍 [COMBOBOX FIXED] ===== RESULTADO =====')
    console.log('🔍 [COMBOBOX FIXED] Encontrados:', results.length)
    console.log('🔍 [COMBOBOX FIXED] Resultados:', results.map(r => r.label))
    console.log('🔍 [COMBOBOX FIXED] ========================')
    
    return results
  }, [options, searchValue])

  // Atualizar o valor de exibição quando o valor prop mudar
  React.useEffect(() => {
    if (value) {
      const option = options.find((option) => option.value === value)
      setDisplayValue(option ? option.label : '')
    } else {
      setDisplayValue('')
    }
  }, [value, options])

  const handleSelect = (selectedValue: string) => {
    console.log('🔍 [COMBOBOX FIXED] Selecionado:', selectedValue)
    onValueChange(selectedValue)
    setOpen(false)
    setSearchValue('')
  }

  const handleCustomValue = () => {
    if (searchValue.trim()) {
      console.log('🔍 [COMBOBOX FIXED] Valor customizado:', searchValue.trim())
      onValueChange(searchValue.trim())
      setOpen(false)
      setSearchValue('')
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && allowCustomValue && searchValue.trim()) {
      event.preventDefault()
      handleCustomValue()
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'w-full justify-between',
            !displayValue && 'text-muted-foreground',
            className
          )}
          disabled={disabled}
        >
          {displayValue || placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0 z-50" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={searchPlaceholder}
            value={searchValue}
            onValueChange={setSearchValue}
            onKeyDown={handleKeyDown}
          />
          <CommandList>
            <CommandEmpty>
              <div className="py-2 text-center text-sm">
                {emptyText}
                {allowCustomValue && searchValue.trim() && (
                  <div className="mt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCustomValue}
                      className="text-xs"
                    >
                      Usar &quot;{searchValue.trim()}&quot;
                    </Button>
                  </div>
                )}
              </div>
            </CommandEmpty>
            <CommandGroup>
              {filteredOptions.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  onSelect={() => handleSelect(option.value)}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === option.value ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  {option.label}
                </CommandItem>
              ))}
              {allowCustomValue && searchValue.trim() && !filteredOptions.some(option => 
                option.label.toLowerCase() === searchValue.toLowerCase()
              ) && (
                <CommandItem
                  value={searchValue.trim()}
                  onSelect={handleCustomValue}
                >
                  <Check className="mr-2 h-4 w-4 opacity-0" />
                  Usar &quot;{searchValue.trim()}&quot;
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}