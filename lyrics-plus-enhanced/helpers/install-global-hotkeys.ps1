$ErrorActionPreference = "Stop"
$source = Join-Path $PSScriptRoot "LyricsPlusEnhancedGlobalHotkeys.ps1"
$config = Join-Path $env:APPDATA "spicetify"
$target = Join-Path $config "LyricsPlusEnhancedGlobalHotkeys.ps1"
$startup = [Environment]::GetFolderPath("Startup")
$linkPath = Join-Path $startup "Lyrics Plus Enhanced Global Hotkeys.lnk"

if (-not (Test-Path -LiteralPath $source)) {
    throw "Helper file is missing: $source"
}

New-Item -ItemType Directory -Path $config -Force | Out-Null
Copy-Item -LiteralPath $source -Destination $target -Force

$shell = New-Object -ComObject WScript.Shell
$link = $shell.CreateShortcut($linkPath)
$link.TargetPath = Join-Path $env:SystemRoot "System32\WindowsPowerShell\v1.0\powershell.exe"
$link.Arguments = '-NoProfile -WindowStyle Hidden -File "' + $target + '"'
$link.WorkingDirectory = $config
$link.Description = "Lyrics Plus Enhanced global playback shortcuts"
$link.Save()

Start-Process -FilePath $link.TargetPath -ArgumentList $link.Arguments -WindowStyle Hidden
Write-Host "Global shortcut helper installed for this Windows account."
