Write-Host "===================================================" -ForegroundColor Magenta
Write-Host "Starting Ayuva Full-Stack Healthcare Platform" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Magenta

$backendDir = Join-Path $PSScriptRoot "backend"
$frontendDir = Join-Path $PSScriptRoot "frontend"

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$backendDir'; python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontendDir'; `$env:Path = [System.Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path','User'); npm.cmd run dev"

Start-Sleep -Seconds 2
Start-Process "http://localhost:3000"

Write-Host "Backend:  http://localhost:8000" -ForegroundColor Green
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host "Ready to explore Ayuva!" -ForegroundColor Yellow
