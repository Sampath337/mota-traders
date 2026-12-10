$projectRoot = Split-Path -Parent $PSScriptRoot
$python = Join-Path $projectRoot ".venv\Scripts\python.exe"

if (-not (Test-Path $python)) {
    Write-Error "Project virtual environment not found. Create it using the setup commands in README.md."
    exit 1
}

$client = New-Object System.Net.Sockets.TcpClient
try {
    $client.Connect("127.0.0.1", 8000)
    Write-Host "Mota Traders is already running at http://127.0.0.1:8000"
    exit 0
} catch {
    # No server is listening yet; start it below.
} finally {
    $client.Dispose()
}

Set-Location $projectRoot
& $python -m uvicorn app.main:app --reload --app-dir backend --host 127.0.0.1 --port 8000
exit $LASTEXITCODE
