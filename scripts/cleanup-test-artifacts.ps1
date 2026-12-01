$ref='klihpjlqofrwpgiqicrh'
$keys = Invoke-RestMethod -Method Get -Uri "https://api.supabase.com/v1/projects/$ref/api-keys?reveal=true" -Headers @{ Authorization = "Bearer $((Get-Content "$env:USERPROFILE\.commandcode\mcp.json" -Raw | ConvertFrom-Json).mcpServers.Supabase.env.SUPABASE_ACCESS_TOKEN)" }
$sr = ($keys | Where-Object { $_.name -eq 'service_role' } | Select-Object -First 1).api_key
$h = @{ apikey=$sr; Authorization="Bearer $sr"; "Content-Type"="application/json" }

# list test objects
$body = '{"prefix":"test","limit":100}'
$objs = Invoke-RestMethod -Method Post -Uri "https://$ref.supabase.co/storage/v1/object/list/question-media" -Headers $h -Body $body
foreach ($o in $objs) {
  $del = @{ prefixes = @("test/$($o.name)") } | ConvertTo-Json
  try {
    Invoke-RestMethod -Method Delete -Uri "https://$ref.supabase.co/storage/v1/object/question-media" -Headers $h -Body $del | Out-Null
    Write-Output "deleted: test/$($o.name)"
  } catch { Write-Output "skip: test/$($o.name) ($($_.Exception.Message))" }
}

# leftover E2E probe setting
try {
  Invoke-RestMethod -Method Delete -Uri "https://$ref.supabase.co/rest/v1/system_settings?key=eq.e2e_probe" -Headers $h | Out-Null
  Write-Output "deleted setting: e2e_probe"
} catch { Write-Output "skip setting: $($_.Exception.Message)" }