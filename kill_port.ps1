$port = 3000
$tcpConns = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
if ($tcpConns) {
    foreach ($conn in $tcpConns) {
        Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue
    }
    Write-Host "Killed existing server on port $port"
} else {
    Write-Host "No server found on port $port"
}
