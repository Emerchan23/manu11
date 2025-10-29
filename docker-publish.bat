@echo off
REM ========================================
REM Script de Build e Push Docker - Windows
REM Sistema de Manutenção Hospitalar
REM ========================================

setlocal enabledelayedexpansion

REM Configurações
set DOCKER_USERNAME=%1
set IMAGE_NAME=hospital-maintenance-system
set REGISTRY=docker.io

REM Cores para output
set GREEN=[92m
set RED=[91m
set YELLOW=[93m
set BLUE=[94m
set NC=[0m

echo %BLUE%========================================%NC%
echo %BLUE%  Docker Build e Push - Windows%NC%
echo %BLUE%  Sistema de Manutenção Hospitalar%NC%
echo %BLUE%========================================%NC%
echo.

REM Verificar se o username foi fornecido
if "%DOCKER_USERNAME%"=="" (
    echo %RED%❌ Erro: Username do Docker Hub não fornecido%NC%
    echo %YELLOW%Uso: docker-publish.bat [USERNAME] [VERSION_TYPE]%NC%
    echo %YELLOW%Exemplo: docker-publish.bat meuuser patch%NC%
    exit /b 1
)

REM Tipo de versão (patch por padrão)
set VERSION_TYPE=%2
if "%VERSION_TYPE%"=="" set VERSION_TYPE=patch

echo %BLUE%🔧 Configurações:%NC%
echo   Username: %DOCKER_USERNAME%
echo   Imagem: %IMAGE_NAME%
echo   Tipo de versão: %VERSION_TYPE%
echo.

REM Verificar se o Docker está rodando
echo %BLUE%🐳 Verificando Docker...%NC%
docker version >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ Docker não está rodando ou não está instalado%NC%
    exit /b 1
)
echo %GREEN%✅ Docker está funcionando%NC%

REM Verificar se o Node.js está disponível
echo %BLUE%📦 Verificando Node.js...%NC%
node --version >nul 2>&1
if errorlevel 1 (
    echo %RED%❌ Node.js não encontrado%NC%
    exit /b 1
)
echo %GREEN%✅ Node.js disponível%NC%

REM Incrementar versão
echo %BLUE%🔢 Incrementando versão...%NC%
node version.js increment %VERSION_TYPE%
if errorlevel 1 (
    echo %RED%❌ Erro ao incrementar versão%NC%
    exit /b 1
)

REM Obter nova versão
for /f %%i in ('node version.js get') do set NEW_VERSION=%%i
echo %GREEN%✅ Nova versão: %NEW_VERSION%%NC%

REM Definir tags
set TAG_LATEST=%REGISTRY%/%DOCKER_USERNAME%/%IMAGE_NAME%:latest
set TAG_VERSION=%REGISTRY%/%DOCKER_USERNAME%/%IMAGE_NAME%:v%NEW_VERSION%
set TAG_MAJOR=%REGISTRY%/%DOCKER_USERNAME%/%IMAGE_NAME%:v1

echo %BLUE%🏷️  Tags que serão criadas:%NC%
echo   - %TAG_LATEST%
echo   - %TAG_VERSION%
echo   - %TAG_MAJOR%
echo.

REM Fazer login no Docker Hub
echo %BLUE%🔐 Fazendo login no Docker Hub...%NC%
echo %YELLOW%Por favor, insira suas credenciais:%NC%
docker login %REGISTRY%
if errorlevel 1 (
    echo %RED%❌ Falha no login do Docker Hub%NC%
    exit /b 1
)
echo %GREEN%✅ Login realizado com sucesso%NC%

REM Build da imagem
echo %BLUE%🔨 Construindo imagem Docker...%NC%
echo %YELLOW%Isso pode levar alguns minutos...%NC%
docker build --target production -t %TAG_LATEST% -t %TAG_VERSION% -t %TAG_MAJOR% .
if errorlevel 1 (
    echo %RED%❌ Falha no build da imagem%NC%
    exit /b 1
)
echo %GREEN%✅ Imagem construída com sucesso%NC%

REM Verificar tamanho da imagem
echo %BLUE%📊 Informações da imagem:%NC%
docker images %DOCKER_USERNAME%/%IMAGE_NAME%

REM Push das imagens
echo %BLUE%📤 Enviando imagens para o Docker Hub...%NC%

echo %YELLOW%Enviando tag latest...%NC%
docker push %TAG_LATEST%
if errorlevel 1 (
    echo %RED%❌ Falha no push da tag latest%NC%
    exit /b 1
)

echo %YELLOW%Enviando tag versioned...%NC%
docker push %TAG_VERSION%
if errorlevel 1 (
    echo %RED%❌ Falha no push da tag versioned%NC%
    exit /b 1
)

echo %YELLOW%Enviando tag major...%NC%
docker push %TAG_MAJOR%
if errorlevel 1 (
    echo %RED%❌ Falha no push da tag major%NC%
    exit /b 1
)

echo.
echo %GREEN%========================================%NC%
echo %GREEN%✅ SUCESSO! Imagem publicada no Docker Hub%NC%
echo %GREEN%========================================%NC%
echo.
echo %BLUE%📋 Resumo:%NC%
echo   Versão: v%NEW_VERSION%
echo   Imagens disponíveis:
echo   - %TAG_LATEST%
echo   - %TAG_VERSION%
echo   - %TAG_MAJOR%
echo.
echo %BLUE%🚀 Para usar a imagem:%NC%
echo   docker pull %DOCKER_USERNAME%/%IMAGE_NAME%:latest
echo   docker run -p 4150:4150 %DOCKER_USERNAME%/%IMAGE_NAME%:latest
echo.
echo %YELLOW%📖 Consulte DOCKER-HUB.md para instruções completas%NC%

endlocal