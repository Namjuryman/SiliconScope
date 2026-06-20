#!/usr/bin/env pwsh

$ErrorActionPreference = "SilentlyContinue"

Write-Host "Stopping SiliconScope demo dev servers..." -ForegroundColor Cyan

$ports = @(8751, 5173, 5174, 5175, 5176, 5177, 5178, 5179, 5180)
foreach ($port in $ports) {
  $owners = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique
  foreach ($owner in $owners) {
    $proc = Get-Process -Id $owner -ErrorAction SilentlyContinue
    if ($proc) {
      Write-Host "Stopping $($proc.ProcessName) on port $port (PID $owner)" -ForegroundColor Yellow
      Stop-Process -Id $owner -Force
    }
  }
}

Write-Host "Done." -ForegroundColor Green
