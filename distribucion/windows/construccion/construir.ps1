# Construye TRAMO Ejes para Windows (instalador NSIS por usuario + portable, sin firmar).
# Compila fuera de OneDrive (C:\workspace\tramo-ejes-build\windows) para no sincronizar node_modules,
# copia el núcleo web común (comun\web) dentro del proyecto Electron y deja los .exe en ..\ (distribucion\windows).
param([switch]$SinInstalarDependencias)
$ErrorActionPreference = 'Stop'
$aqui   = Split-Path -Parent $MyInvocation.MyCommand.Path   # ...\distribucion\windows\construccion
$dist   = Split-Path -Parent $aqui                          # ...\distribucion\windows
$raiz   = Split-Path -Parent (Split-Path -Parent $dist)     # ...\TRAMO Ejes
$fuente = Join-Path $raiz 'windows'
$web    = Join-Path $raiz 'comun\web'
$obra   = 'C:\workspace\tramo-ejes-build\windows'

# Node.js portable (instalado en C:\workspace\node). Si no está, se usa el del sistema.
if (Test-Path 'C:\workspace\node\node.exe') { $env:Path = "C:\workspace\node;$env:Path" }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'No encuentro Node.js/npm. Instálalo (https://nodejs.org) o descomprímelo en C:\workspace\node.' }
$env:CSC_IDENTITY_AUTO_DISCOVERY = 'false'   # sin certificado de firma
$env:ELECTRON_BUILDER_CACHE = 'C:\workspace\tramo-ejes-build\cache-electron-builder'
$env:electron_config_cache = 'C:\workspace\tramo-ejes-build\cache-electron'

Write-Host "Copiando proyecto a $obra ..."
New-Item -ItemType Directory -Force $obra | Out-Null
robocopy $fuente $obra /MIR /XD node_modules salida web /NFL /NDL /NJH /NJS /NP | Out-Null
robocopy $web (Join-Path $obra 'web') /MIR /NFL /NDL /NJH /NJS /NP | Out-Null

Push-Location $obra
$ErrorActionPreference = 'Continue'   # npm y electron-builder escriben avisos por stderr
try {
    if (-not $SinInstalarDependencias -or -not (Test-Path 'node_modules')) {
        & npm install --no-audit --no-fund
        if ($LASTEXITCODE -ne 0) { throw "npm install falló ($LASTEXITCODE)" }
    }
    & npx electron-builder --win nsis portable --x64 --publish never
    if ($LASTEXITCODE -ne 0) { throw "electron-builder falló ($LASTEXITCODE)" }
} finally { Pop-Location; $ErrorActionPreference = 'Stop' }

$version = (Get-Content (Join-Path $fuente 'package.json') -Raw | ConvertFrom-Json).version
foreach ($n in "TRAMO-Ejes-Instalador-$version.exe", "TRAMO-Ejes-Portable-$version.exe") {
    Copy-Item (Join-Path $obra "salida\$n") (Join-Path $dist $n) -Force
    Write-Host ("Listo: {0} ({1:N1} MB)" -f (Join-Path $dist $n), ((Get-Item (Join-Path $dist $n)).Length / 1MB))
}
