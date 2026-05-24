@echo off
setlocal
title Zadoni Club - Servidor Local
cd /d "%~dp0"

echo.
echo Preparando o Zadoni Club...
echo.

if not exist "node_modules" (
  echo Instalando dependencias...
  call npm.cmd install
  if errorlevel 1 goto erro
)

echo Gerando versao local...
call npm.cmd run build
if errorlevel 1 goto erro

echo.
echo Abrindo em http://127.0.0.1:5173/
echo.
start "" cmd /c "timeout /t 3 >nul && start "" http://127.0.0.1:5173/"

node ".\scripts\servidor-local.mjs"
goto fim

:erro
echo.
echo Nao foi possivel iniciar o sistema.
echo Envie uma foto desta janela para verificarmos o erro.

:fim
echo.
pause
