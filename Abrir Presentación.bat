@echo off
cd /d "%~dp0"
echo.
echo  Iniciando servidor local...
echo.
node "servidor.js"
if errorlevel 1 (
  echo.
  echo  ERROR: No se pudo iniciar Node.js.
  echo  Asegurate de tener Node.js instalado.
  pause
)
