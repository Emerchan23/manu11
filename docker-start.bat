@echo off
echo 🐳 Iniciando Sistema de Manutenção Hospitalar com Docker...
echo.

REM Verificar se Docker está instalado
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker não está instalado. Por favor, instale o Docker primeiro.
    pause
    exit /b 1
)

REM Verificar se Docker Compose está instalado
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose não está instalado. Por favor, instale o Docker Compose primeiro.
    pause
    exit /b 1
)

echo ✅ Docker e Docker Compose encontrados
echo.

REM Parar containers existentes se estiverem rodando
echo 🛑 Parando containers existentes...
docker-compose down

echo.
echo 🏗️  Construindo e iniciando containers...
echo    - Container 1: XAMPP com MariaDB (porta 3306)
echo    - Container 2: Sistema de Manutenção (porta 4150)
echo.

REM Construir e iniciar os containers
docker-compose up --build -d

echo.
echo ⏳ Aguardando containers iniciarem...
timeout /t 10 /nobreak >nul

REM Verificar status dos containers
echo.
echo 📊 Status dos containers:
docker-compose ps

echo.
echo 🎉 Sistema iniciado com sucesso!
echo.
echo 📍 Acessos disponíveis:
echo    🌐 Sistema de Manutenção: http://localhost:4150
echo    🗄️  phpMyAdmin (XAMPP): http://localhost:8080/phpmyadmin
echo    🔌 MariaDB: localhost:3306
echo.
echo 📝 Para parar o sistema: docker-compose down
echo 📝 Para ver logs: docker-compose logs -f
echo.
pause