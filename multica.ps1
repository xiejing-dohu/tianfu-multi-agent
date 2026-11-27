param([ValidateSet("start","stop","status","logs","check")][string]$Action="status")
$ErrorActionPreference="Stop"
Push-Location $PSScriptRoot
try {
  $argsList=@("compose","-p","multica-local","--env-file",".env","-f","multica-compose.yml","-f","mail.override.yml","-f","runner.override.yml")
  if($Action -eq "start") { & docker @argsList config --quiet; if($LASTEXITCODE -ne 0){throw "Invalid Compose configuration"}; & docker @argsList up -d }
  elseif($Action -eq "stop") { & docker @argsList stop }
  elseif($Action -eq "status") { & docker @argsList ps }
  elseif($Action -eq "logs") { & docker @argsList logs --tail 50 runner }
  else { & docker @argsList config --quiet }
  if($LASTEXITCODE -ne 0){throw "Docker command failed"}
} finally { Pop-Location }
