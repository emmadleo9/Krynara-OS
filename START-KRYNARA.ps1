$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$bundledNode = Join-Path $root 'tools\node-v22.23.4-win-x64'
if (Test-Path -LiteralPath (Join-Path $bundledNode 'node.exe')) {
    $npmBin = Join-Path $bundledNode 'node_modules\npm\bin'
    $env:PATH = "$bundledNode;$npmBin;$env:PATH"
    $env:LOCALAPPDATA = Join-Path $root 'app-data'
    $env:npm_config_cache = Join-Path $root 'cache'
    $env:TEMP = Join-Path $root 'temp'
    $env:TMP = $env:TEMP
    New-Item -ItemType Directory -Force -Path $env:npm_config_cache, $env:TEMP | Out-Null
}
$runtime = Join-Path $env:LOCALAPPDATA 'Krynara-OS\runtime'
New-Item -ItemType Directory -Force -Path $runtime | Out-Null

# --- Prerequisites -----------------------------------------------------------
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw 'Node.js is required. Install Node.js (>=22.19), then run MASTER START Krynara-OS V.04.bat again.'
}
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    throw 'npm.cmd was not found. Repair the Node.js installation and try again.'
}

$nodeVersionText = (& node --version).Trim().TrimStart('v')
try {
    $nodeVersion = [version]$nodeVersionText
} catch {
    throw "Could not read the installed Node.js version: $nodeVersionText"
}
if ($nodeVersion -lt [version]'22.19') {
    throw "Node.js 22.19 or newer is required; found $nodeVersionText."
}

# --- Install dependencies if missing -----------------------------------------
foreach ($directory in @('gateway', 'console')) {
    $project = Join-Path $root $directory
    $modules = Join-Path $project 'node_modules'
    if (-not (Test-Path $modules)) {
        Write-Host "[Krynara-OS] Installing missing $directory dependencies..."
        Push-Location $project
        try {
            $hasLockfile = (Test-Path -LiteralPath (Join-Path $project 'npm-shrinkwrap.json')) -or
                (Test-Path -LiteralPath (Join-Path $project 'package-lock.json'))
            if ($hasLockfile) {
                & npm.cmd ci --no-audit --no-fund
            } else {
                & npm.cmd install --no-package-lock --no-audit --no-fund
            }
            if ($LASTEXITCODE -ne 0) {
                throw "Dependency installation failed for $directory (exit $LASTEXITCODE)."
            }
        } finally {
            Pop-Location
        }
    }
}

# --- Build OpenWA if needed --------------------------------------------------
$gatewayDir = Join-Path $root 'gateway'
$openwaMain = Join-Path $gatewayDir 'dist\main.js'
if (-not (Test-Path -LiteralPath $openwaMain)) {
    Write-Host '[Krynara-OS] Building OpenWA gateway...'
    Push-Location $gatewayDir
    try {
        & npm.cmd run build --silent
        if ($LASTEXITCODE -ne 0) {
            throw 'OpenWA build failed.'
        }
    } finally {
        Pop-Location
    }
}

# --- Start the coordinator launcher ------------------------------------------
$launcher = Join-Path $root 'scripts\start-singularity.js'
Write-Host '[Krynara-OS] Starting the gateway first, then waiting for its API health check before starting the console.'
& node $launcher
if ($LASTEXITCODE -ne 0) {
    throw "KRYNARA master startup failed (exit $LASTEXITCODE). Check the error above and verify ports 2785 and 5173."
}

Write-Host '[Krynara-OS] Startup complete.'
Write-Host '[Krynara-OS] Console: http://localhost:5173'
Write-Host '[Krynara-OS] Gateway: http://127.0.0.1:2785'
