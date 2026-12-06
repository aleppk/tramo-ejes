# Construye TRAMO Ejes para Android: APK firmada + AAB firmado (para Google Play).
# Compila fuera de OneDrive (C:\workspace\tramo-ejes-build\android) para no sincronizar cachés de Gradle,
# copia también el núcleo web común (comun\web): Gradle lo mete en los assets (tarea copiarNucleoWeb). Deja los artefactos en ..\ (distribucion\android).
param([switch]$SoloDebug)
$ErrorActionPreference = 'Stop'
$aqui   = Split-Path -Parent $MyInvocation.MyCommand.Path   # ...\distribucion\android\construccion
$dist   = Split-Path -Parent $aqui                          # ...\distribucion\android
$raiz   = Split-Path -Parent (Split-Path -Parent $dist)     # ...\TRAMO Ejes
$fuente = Join-Path $raiz 'android'
$web    = Join-Path $raiz 'comun\web'
$obraRaiz = 'C:\workspace\tramo-ejes-build\android-src'    # misma estructura que el repositorio: android\ + comun\web\
$obra   = Join-Path $obraRaiz 'android'
$props  = Join-Path $aqui 'clave\keystore.properties'

if (-not $env:JAVA_HOME) { $env:JAVA_HOME = 'C:\Program Files\Microsoft\jdk-17.0.21.21-hotspot' }
$env:ANDROID_HOME = 'C:\workspace\android-sdk'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
if (-not $SoloDebug -and -not (Test-Path $props)) { throw "Falta la clave de firma: $props" }

Write-Host "Copiando fuente a $obra ..."
New-Item -ItemType Directory -Force $obra | Out-Null
robocopy $fuente $obra /MIR /XD build .gradle .kotlin /NFL /NDL /NJH /NJS /NP | Out-Null
robocopy $web (Join-Path $obraRaiz 'comun\web') /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
Set-Content -Path (Join-Path $obra 'local.properties') -Value ("sdk.dir=" + ($env:ANDROID_HOME -replace '\\','\\'))

Push-Location $obra
$ErrorActionPreference = 'Continue'   # Gradle escribe avisos por stderr
try {
    $tareas = @(if ($SoloDebug) { 'assembleDebug' } else { 'assembleRelease'; 'bundleRelease' })
    & .\gradlew.bat --no-daemon @tareas "-PfirmaProps=$props"
    if ($LASTEXITCODE -ne 0) { throw "Gradle falló ($LASTEXITCODE)" }
} finally { Pop-Location; $ErrorActionPreference = 'Stop' }

if (-not $SoloDebug) {
    $version = (Select-String -Path (Join-Path $fuente 'app\build.gradle.kts') -Pattern 'versionName = "(.+)"').Matches[0].Groups[1].Value
    $apk = Join-Path $dist "TRAMO-Ejes-$version.apk"
    $aab = Join-Path $dist "TRAMO-Ejes-$version.aab"
    Copy-Item (Join-Path $obra 'app\build\outputs\apk\release\app-release.apk') $apk -Force
    Copy-Item (Join-Path $obra 'app\build\outputs\bundle\release\app-release.aab') $aab -Force
    $bt = Get-ChildItem "$env:ANDROID_HOME\build-tools" | Sort-Object Name -Descending | Select-Object -First 1
    & "$($bt.FullName)\apksigner.bat" verify --print-certs $apk
    & "$env:JAVA_HOME\bin\jarsigner.exe" -verify $aab | Select-Object -Last 1
    foreach ($f in $apk, $aab) { Write-Host ("Listo: {0} ({1:N0} KB)" -f $f, ((Get-Item $f).Length / 1KB)) }
}
