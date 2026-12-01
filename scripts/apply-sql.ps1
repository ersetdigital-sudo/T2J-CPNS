# Apply a .sql file to the Supabase project via the Management API.
# Usage: .\scripts\apply-sql.ps1 -File supabase\migrations\0001_init.sql
param(
  [Parameter(Mandatory = $true)][string]$File,
  [string]$ProjectRef = "klihpjlqofrwpgiqicrh"
)

$ErrorActionPreference = "Stop"
$mcpPath = "$env:USERPROFILE\.commandcode\mcp.json"
$token = (Get-Content $mcpPath -Raw | ConvertFrom-Json).mcpServers.Supabase.env.SUPABASE_ACCESS_TOKEN
if (-not $token) { throw "SUPABASE_ACCESS_TOKEN not found in $mcpPath" }

$full = (Resolve-Path $File).Path
$sql = [System.IO.File]::ReadAllText($full, [System.Text.Encoding]::UTF8)

$payload = @{ query = $sql } | ConvertTo-Json -Compress -Depth 5
$bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)

try {
  $resp = Invoke-WebRequest -Method Post `
    -Uri "https://api.supabase.com/v1/projects/$ProjectRef/database/query" `
    -Headers @{ Authorization = "Bearer $token" } `
    -ContentType "application/json; charset=utf-8" `
    -Body $bytes `
    -TimeoutSec 120 `
    -UseBasicParsing
  Write-Output "OK: $File"
  if ($resp.Content -and $resp.Content.Trim() -ne "[]") { Write-Output $resp.Content }
} catch {
  Write-Output "FAILED: $File"
  $msg = $_.Exception.Message
  if ($_.ErrorDetails -and $_.ErrorDetails.Message) { $msg = $_.ErrorDetails.Message }
  Write-Output $msg
  exit 1
}