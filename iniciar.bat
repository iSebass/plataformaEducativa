@echo off
setlocal
title Plataforma Educativa - iSebas

set "ROOT_DIR=%~dp0"
cd /d "%ROOT_DIR%"

echo ============================================================
echo      Iniciando Plataforma Educativa - iSebas (Local)
echo ============================================================
echo.

set "DB_ENGINE=sqlite"
set "DJANGO_DEBUG=1"
set "CELERY_TASK_ALWAYS_EAGER=1"
set "ADMIN_EMAIL=admin@portal.local"
set "ADMIN_PASSWORD=cambia-esta-contrasena"
set "DEMO_STUDENT_PASSWORD=demo-portal-2027"

echo [1/4] Verificando dependencias del Backend (Python / Django)...
cd /d "%ROOT_DIR%apps\api"
call uv pip install -r requirements.txt
if errorlevel 1 (
    echo [ERROR] No se pudieron instalar las dependencias con uv.
    pause
    exit /b %errorlevel%
)

echo.
echo [2/4] Aplicando migraciones de base de datos (SQLite)...
call uv run python manage.py migrate
if errorlevel 1 (
    echo [ERROR] Fallo al ejecutar las migraciones.
    pause
    exit /b %errorlevel%
)

echo.
echo [3/4] Cargando cursos iniciales y guias de contenido...
call uv run python manage.py seed_demo
call uv run python manage.py sync_content

echo.
echo [4/4] Verificando dependencias del Frontend (Vite / React)...
cd /d "%ROOT_DIR%apps\web"
if not exist "node_modules\vite" (
    echo Instalando paquetes npm necesarios para el frontend...
    call npm install
)

echo.
echo ============================================================
echo  Lanzando Backend y Frontend...
echo ============================================================
cd /d "%ROOT_DIR%"

start "Backend - Django API" cmd /k "cd /d %ROOT_DIR%apps\api && uv run python manage.py runserver 127.0.0.1:8000"

start "Frontend - Vite Web" cmd /k "cd /d %ROOT_DIR%apps\web && npm run dev"

echo.
echo Abriendo navegador en http://localhost:5173 ...
timeout /t 5 /nobreak >nul
start http://localhost:5173

echo.
echo ============================================================
echo  Servidores iniciados correctamente.
echo   - Web:   http://localhost:5173
echo   - Admin: http://localhost:5173/api/admin/
echo.
echo  Credenciales de acceso:
echo   - Estudiante: estudiante@demo.local  /  demo-portal-2027
echo   - Admin:      admin@portal.local       /  cambia-esta-contrasena
echo.
echo  IMPORTANTE: No cierres las dos ventanas de consola negras
echo  mientras estes usando la plataforma.
echo ============================================================
echo.