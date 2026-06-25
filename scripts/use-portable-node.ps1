$nodeRoot = Resolve-Path (Join-Path $PSScriptRoot "..\.tools\node-v24.14.0-win-x64")
$env:Path = "$($nodeRoot.Path);$env:Path"

Write-Host "Portable Node added to this terminal:"
& (Join-Path $nodeRoot.Path "node.exe") --version
& (Join-Path $nodeRoot.Path "npm.cmd") --version
