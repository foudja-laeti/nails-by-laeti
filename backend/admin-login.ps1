if (-not $env:ADMIN_EMAIL -or -not $env:ADMIN_PASSWORD) {
    Write-Host "Définis d'abord ADMIN_EMAIL et ADMIN_PASSWORD dans ce terminal."
    return
}

$body = @{ email = $env:ADMIN_EMAIL; password = $env:ADMIN_PASSWORD } | ConvertTo-Json
$login = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/login" -ContentType "application/json" -Body $body
$headers = @{ Authorization = "Bearer $($login.token)" }
Write-Host "Connectée."