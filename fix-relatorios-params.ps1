# Script para corrigir params.id em todas as APIs de relatórios
Write-Host "🔧 Iniciando correção das APIs de relatórios..." -ForegroundColor Green

# Lista de arquivos para corrigir
$files = @(
    "app\api\relatorios\equipment\[id]\test\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-pdfkit\route.ts",
    "app\api\relatorios\companies\[id]\pdf\route.ts",
    "app\api\relatorios\equipment\[id]\pdf\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-download\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-optimized\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-minimal\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-simple\route.ts",
    "app\api\relatorios\equipment\[id]\stats\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-instant\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-fast\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-html\route.ts",
    "app\api\relatorios\companies\[id]\details\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-working\route.ts",
    "app\api\relatorios\equipment\[id]\history\route.ts",
    "app\api\relatorios\companies\[id]\financial\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-real\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-emergency\route.ts"
)

$totalFiles = $files.Count
$processedFiles = 0

foreach ($file in $files) {
    $processedFiles++
    Write-Host "[$processedFiles/$totalFiles] Processando: $file" -ForegroundColor Yellow
    
    if (Test-Path $file) {
        try {
            # Ler o conteúdo do arquivo
            $content = Get-Content $file -Raw -Encoding UTF8
            
            # Fazer as substituições necessárias
            $modified = $false
            
            # 1. Corrigir declaração de função com params
            if ($content -match '\{ params \}: \{ params: \{ id: string \} \}') {
                $content = $content -replace '\{ params \}: \{ params: \{ id: string \} \}', '{ params }: { params: Promise<{ id: string }> }'
                $modified = $true
                Write-Host "   ✅ Corrigido tipo de params" -ForegroundColor Green
            }
            
            # 2. Adicionar await params no início da função
            if ($content -match 'const \w+Id = parseInt\(params\.id\)') {
                # Encontrar a primeira ocorrência de params.id e adicionar await antes
                $content = $content -replace '(export async function \w+\([^{]+\{[^}]*\}\s*\)\s*\{[^}]*?)(const \w+Id = parseInt\(params\.id\))', '$1const { id } = await params;$2'
                $content = $content -replace 'const (\w+)Id = parseInt\(params\.id\)', 'const $1Id = parseInt(id)'
                $modified = $true
                Write-Host "   ✅ Adicionado await params e corrigido parseInt" -ForegroundColor Green
            }
            
            # 3. Substituir outras ocorrências de params.id por id
            if ($content -match 'params\.id') {
                $content = $content -replace 'params\.id', 'id'
                $modified = $true
                Write-Host "   ✅ Substituído params.id por id" -ForegroundColor Green
            }
            
            # Salvar o arquivo se foi modificado
            if ($modified) {
                Set-Content $file -Value $content -Encoding UTF8
                Write-Host "   💾 Arquivo salvo com sucesso" -ForegroundColor Green
            } else {
                Write-Host "   ℹ️ Nenhuma modificação necessária" -ForegroundColor Blue
            }
            
        } catch {
            Write-Host "   ❌ Erro ao processar arquivo: $_" -ForegroundColor Red
        }
    } else {
        Write-Host "   ⚠️ Arquivo não encontrado" -ForegroundColor Yellow
    }
}

Write-Host "🎉 Correção das APIs de relatórios concluída!" -ForegroundColor Green
Write-Host "📊 Total de arquivos processados: $processedFiles" -ForegroundColor Cyan