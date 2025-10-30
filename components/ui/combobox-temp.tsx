"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export interface ComboboxOption {
  value: string
  label: string
}

interface ComboboxProps {
  options: ComboboxOption[]
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  className?: string
  disabled?: boolean
}

export function ComboboxTemp({
  options,
  value,
  onValueChange,
  placeholder = "Selecione uma opção...",
  searchPlaceholder = "Pesquisar...",
  emptyText = "Nenhuma opção encontrada.",
  className,
  disabled = false,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [searchValue, setSearchValue] = React.useState("")

  // Log inicial
  console.log(`🚀 [COMBOBOX TEMP] Iniciando busca - ${new Date().toISOString()}`)
  console.log(`🚀 [COMBOBOX TEMP] Termo de busca: "${searchValue}"`)
  console.log(`🚀 [COMBOBOX TEMP] Total de opções disponíveis: ${options.length}`)

  // Log das opções
  options.forEach((option, index) => {
    console.log(`🚀 [COMBOBOX TEMP] Opção ${index + 1}: "${option.label}" (value: ${option.value})`)
  })

  // Filtrar opções
  console.log(`🔍 [COMBOBOX TEMP FILTER] Executando filtro com termo: "${searchValue}"`)
  const filteredOptions = React.useMemo(() => {
    if (!searchValue.trim()) {
      console.log(`🔍 [COMBOBOX TEMP] Sem termo de busca - retornando todas as ${options.length} opções`)
      return options
    }

    const searchTerm = searchValue.toLowerCase().trim()
    console.log(`🔍 [COMBOBOX TEMP] Termo normalizado: "${searchTerm}"`)

    const filtered = options.filter((option) => {
      const matches = option.label.toLowerCase().includes(searchTerm)
      console.log(`🔍 [COMBOBOX TEMP] Testando "${option.label}" -> ${matches ? '✅ ENCONTROU' : '❌ NÃO ENCONTROU'}`)
      return matches
    })

    console.log(`🎯 [COMBOBOX TEMP] RESULTADO FINAL: ${filtered.length} opções encontradas`)
    filtered.forEach((option, index) => {
      console.log(`🎯 [COMBOBOX TEMP] Resultado ${index + 1}: "${option.label}"`)
    })

    return filtered
  }, [options, searchValue])

  const selectedOption = options.find((option) => option.value === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between", className)}
          disabled={disabled}
        >
          {selectedOption ? selectedOption.label : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0">
        <Command>
          <CommandInput
            placeholder={searchPlaceholder}
            value={searchValue}
            onValueChange={(value) => {
              console.log(`📝 [COMBOBOX TEMP] Usuário digitou: "${value}"`)
              setSearchValue(value)
            }}
          />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {filteredOptions.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  onSelect={(currentValue) => {
                    console.log(`✅ [COMBOBOX TEMP] Opção selecionada: "${currentValue}"`)
                    onValueChange?.(currentValue === value ? "" : currentValue)
                    setOpen(false)
                    setSearchValue("")
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === option.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}