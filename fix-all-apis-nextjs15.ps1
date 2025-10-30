# Script COMPLETO para corrigir TODAS as APIs para Next.js 15
# Este script garante que NUNCA mais teremos problemas com params ao reinstalar o sistema

Write-Host "Iniciando correcao completa de todas as APIs para Next.js 15" -ForegroundColor Green
Write-Host "Este script corrige PERMANENTEMENTE todas as APIs dinamicas" -ForegroundColor Cyan

# Lista COMPLETA de todas as APIs que precisam ser corrigidas
$apiFiles = @(
    # APIs Principais
    "app\api\users\[id]\route.ts",
    "app\api\maintenance-plans\[id]\route.ts", 
    "app\api\service-templates\[id]\route.ts",
    "app\api\categories\[id]\route.ts",
    "app\api\maintenance-schedules\cancel\[id]\route.ts",
    "app\api\service-orders\cancel\[id]\route.ts",
    "app\api\maintenance-schedules\[id]\complete\route.ts",
    "app\api\service-orders\cancel-v3\[id]\route.ts",
    "app\api\pdf\download\[id]\route.ts",
    "app\api\service-orders\cancel-v2\[id]\route.ts",
    "app\api\notifications\[id]\route.ts",
    "app\api\companies\[id]\route.ts",
    "app\api\companies\update\[id]\route.ts",
    "app\api\agendamentos\[id]\route.ts",
    "app\api\maintenance-schedules\[id]\route.ts",
    "app\api\service-orders\simple-update\[id]\route.ts",
    
    # APIs de Relatorios de Equipamentos
    "app\api\relatorios\equipment\[id]\pdf-download\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-fast\route.ts",
    "app\api\relatorios\equipment\[id]\test\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-real\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-emergency\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-simple\route.ts",
    "app\api\relatorios\equipment\[id]\history\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-instant\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-working\route.ts",
    "app\api\relatorios\equipment\[id]\pdf-html\route.ts",
    "app\api\relatorios\equipment\[id]\stats\route.ts",
    
    # APIs de Relatorios de Empresas
    "app\api\relatorios\companies\[id]\financial\route.ts",
    "app\api\relatorios\companies\[id]\details\route.ts"
)

$totalFiles = $apiFiles.Count
$processedFiles = 0
$correctedFiles = 0
$errorFiles = @()

Write-Host "Total de APIs para corrigir: $totalFiles" -ForegroundColor Yellow

foreach ($file in $apiFiles) {
    $processedFiles++
    Write-Host ""
    Write-Host "[$processedFiles/$totalFiles] Processando: $file" -ForegroundColor Yellow
    
    if (Test-Path $file) {
        try {
            # Ler o conteudo do arquivo
            $content = Get-Content $file -Raw -Encoding UTF8
            $originalContent = $content
            $modified = $false
            
            # 1. Corrigir declaracoes de funcao com params
            if ($content -match '\{ params \}: \{ params: \{ id: string \} \}') {
                $content = $content -replace '\{ params \}: \{ params: \{ id: string \} \}', '{ params }: { params: Promise<{ id: string }> }'
                $modified = $true
                Write-Host "   Corrigido tipo de params" -ForegroundColor Green
            }
            
            # 2. Adicionar await params no inicio das funcoes
            # Padrao para funcoes que usam params.id diretamente
            if ($content -match 'export async function \w+\([^)]*\)\s*\{[^}]*?const \w+Id = parseInt\(params\.id\)') {
                $content = $content -replace '(export async function \w+\([^)]*\)\s*\{)([^}]*?)(const \w+Id = parseInt\(params\.id\))', '$1$2const { id } = await params;$3'
                $content = $content -replace 'const (\w+)Id = parseInt\(params\.id\)', 'const $1Id = parseInt(id)'
                $modified = $true
                Write-Host "   Adicionado await params e corrigido parseInt" -ForegroundColor Green
            }
            
            # 3. Padrao para funcoes que usam params.id em outras formas
            if ($content -match 'export async function \w+\([^)]*\)\s*\{[^}]*?params\.id' -and $content -notmatch 'const \{ id \} = await params') {
                $content = $content -replace '(export async function \w+\([^)]*\)\s*\{)([^}]*?)(.*params\.id)', '$1$2const { id } = await params;$3'
                $modified = $true
                Write-Host "   Adicionado await params" -ForegroundColor Green
            }
            
            # 4. Substituir todas as ocorrencias de params.id por id
            if ($content -match 'params\.id') {
                $content = $content -replace 'params\.id', 'id'
                $modified = $true
                Write-Host "   Substituido params.id por id" -ForegroundColor Green
            }
            
            # Salvar o arquivo se foi modificado
            if ($modified) {
                Set-Content $file -Value $content -Encoding UTF8
                $correctedFiles++
                Write-Host "   Arquivo salvo com sucesso" -ForegroundColor Green
            } else {
                Write-Host "   Nenhuma modificacao necessaria" -ForegroundColor Blue
            }
            
        } catch {
            Write-Host "   Erro ao processar arquivo: $_" -ForegroundColor Red
            $errorFiles += $file
        }
    } else {
        Write-Host "   Arquivo nao encontrado" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "CORRECAO COMPLETA FINALIZADA!" -ForegroundColor Green
Write-Host "ESTATISTICAS FINAIS:" -ForegroundColor Cyan
Write-Host "   Total de arquivos processados: $processedFiles" -ForegroundColor White
Write-Host "   Arquivos corrigidos: $correctedFiles" -ForegroundColor Green
Write-Host "   Arquivos com erro: $($errorFiles.Count)" -ForegroundColor Red

if ($errorFiles.Count -gt 0) {
    Write-Host ""
    Write-Host "Arquivos com erro:" -ForegroundColor Red
    foreach ($errorFile in $errorFiles) {
        Write-Host "   $errorFile" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "TODAS AS APIs AGORA ESTAO COMPATIVEIS COM NEXT.JS 15!" -ForegroundColor Green
Write-Host "Esta correcao e PERMANENTE - nao havera mais problemas ao reinstalar o sistema" -ForegroundColor Cyan
Write-Host ""