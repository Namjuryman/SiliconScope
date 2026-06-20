#!/usr/bin/env pwsh

$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$BackendDir = Join-Path $ScriptDir "backend"
$FrontendDir = Join-Path $ScriptDir "frontend"

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  SiliconScope Demo - dev launcher" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path (Join-Path $BackendDir "node_modules"))) {
  Write-Host "[setup] Installing backend dependencies..." -ForegroundColor Yellow
  Push-Location $BackendDir
  npm ci
  Pop-Location
}

if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
  Write-Host "[setup] Installing frontend dependencies..." -ForegroundColor Yellow
  Push-Location $FrontendDir
  npm ci
  Pop-Location
}

Write-Host "[1/2] Starting backend API on http://127.0.0.1:8751" -ForegroundColor Yellow
Start-Process -FilePath "powershell" -ArgumentList @(
  "-NoExit",
  "-Command",
  "cd '$BackendDir'; npm run dev"
) -WindowStyle Normal

Start-Sleep -Seconds 2

Write-Host "[2/2] Starting frontend on http://127.0.0.1:5173" -ForegroundColor Yellow
Start-Process -FilePath "powershell" -ArgumentList @(
  "-NoExit",
  "-Command",
  "cd '$FrontendDir'; npm run dev -- --host 127.0.0.1"
) -WindowStyle Normal

Write-Host ""
Write-Host "Open: http://127.0.0.1:5173" -ForegroundColor Green
Write-Host "This public demo uses a sampled metadata database and includes no PDFs." -ForegroundColor Gray
