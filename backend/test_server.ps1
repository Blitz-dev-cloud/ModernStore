$baseUrl = "http://localhost:5000"

Write-Host "1. Registering User..."
try {
    $body = @{
        name = "Test User"
        email = "test@example.com"
        password = "password123"
    } | ConvertTo-Json
    $registerResponse = Invoke-RestMethod -Method Post -Uri "$baseUrl/api/auth/register" -ContentType "application/json" -Body $body
    $registerResponse | ConvertTo-Json
} catch {
    Write-Host "Registration failed or user already exists: $_"
}

Write-Host "`n2. Logging In..."
try {
    $body = @{
        email = "test@example.com"
        password = "password123"
    } | ConvertTo-Json
    $loginResponse = Invoke-RestMethod -Method Post -Uri "$baseUrl/api/auth/login" -ContentType "application/json" -Body $body
    $token = $loginResponse.token
    Write-Host "Token received successfully"
} catch {
    Write-Host "Login failed: $_"
    exit 1
}

if ($token) {
    Write-Host "`n3. Accessing Profile..."
    try {
        $headers = @{ "Authorization" = "Bearer $token" }
        $profileResponse = Invoke-RestMethod -Method Get -Uri "$baseUrl/api/auth/profile" -Headers $headers
        # Output only relevant parts to keep it clean
        $profileResponse | Select-Object -Property message, user | ConvertTo-Json -Depth 2
    } catch {
        Write-Host "Profile access failed: $_"
    }
}
