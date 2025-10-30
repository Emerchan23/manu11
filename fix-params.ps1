# Script para corrigir o uso de params sem await em todas as rotas dinâmicas

$files = @(
    "app\api\maintenance-types\[id]\route.ts",
    "app\api\maintenance-types\update\[id]\route.ts",
    "app\api\service-orders\update\[id]\route.ts",
    "app\api\agendamentos\[id]\route.ts",
    "app\api\agendamentos\[id]\recurrence-info\route.ts",
    "app\api\companies\[id]\route.ts",
    "app\api\companies\update\[id]\route.ts",
    "app\api\maintenance-schedules\[id]\route.ts",
    "app\api\pdf\service-order\[id]\route.ts",
    "app\api\pdf\new-download\[id]\route.ts",
    "app\api\equipment-test\[id]\route.ts"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "Corrigindo $file..."
        
        # Ler o conteúdo do arquivo
        $content = Get-Content $file -Raw
        
        # Fazer as substituições
        $content = $content -replace '\{ params \}: \{ params: \{ id: string \} \}', '{ params }: { params: Promise<{ id: string }> }'
        $content = $content -replace 'const \{ id \} = params', 'const { id } = await params'
        $content = $content -replace 'const id = params\.id', 'const { id } = await params'
        $content = $content -replace 'params\.id', 'id'
        
        # Salvar o arquivo
        Set-Content $file -Value $content -NoNewline
        
        Write-Host "✅ $file corrigido"
    } else {
        Write-Host "❌ $file não encontrado"
    }
}

Write-Host "🎉 Correção concluída!"