Write-Host "Checking for running MongoDB service locally..." -ForegroundColor Cyan
$mongoService = Get-Service -Name "mongo*" -ErrorAction SilentlyContinue | Select-Object -First 1
if ($mongoService) {
    if ($mongoService.Status -ne "Running") {
        Write-Host "Starting local MongoDB service..." -ForegroundColor Yellow
        Start-Service -Name $mongoService.Name -ErrorAction SilentlyContinue
        if ($error) {
            Write-Host "Could not start MongoDB service automatically. Please make sure MongoDB is running." -ForegroundColor Red
        }
    } else {
        Write-Host "MongoDB service is already running." -ForegroundColor Green
    }
} else {
    Write-Host "MongoDB Windows service was not found. Please ensure your database is running on localhost:27017 before proceeding." -ForegroundColor Yellow
}

Write-Host "Launching Spring Boot Backend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'library-management-backend'; .\mvnw.cmd spring-boot:run"

Write-Host "Launching Vite React Frontend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'library-management-frontend'; npm run dev"

Write-Host "All services have been successfully launched in separate window logs." -ForegroundColor Green
