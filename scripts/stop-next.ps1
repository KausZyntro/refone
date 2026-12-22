param([string]$ProjectDir)

$ErrorActionPreference = "SilentlyContinue"

$procs = Get-CimInstance Win32_Process | Where-Object {
    $_.Name -eq "node.exe" -and
    $_.CommandLine -ne $null -and
    $_.CommandLine -like "*$ProjectDir*" -and
    $_.CommandLine -match "next"
}

foreach ($p in $procs) {
    Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
}

Start-Sleep -Milliseconds 500
Remove-Item -LiteralPath (Join-Path $ProjectDir ".next\dev\lock") -Force -ErrorAction SilentlyContinue
