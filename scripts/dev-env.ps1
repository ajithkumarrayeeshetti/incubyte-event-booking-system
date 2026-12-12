# dev-env.ps1
# This script configures the development environment for the current session.
# It prioritizes the D drive for caches and temporary files to save C drive space.

$DEV_CACHE = "D:\Incubyte-Dev-Cache"

# npm cache
$env:npm_config_cache = "$DEV_CACHE\npm"

# Temporary files
$env:TEMP = "$DEV_CACHE\tmp"
$env:TMP = "$DEV_CACHE\tmp"

# Playwright browsers
$env:PLAYWRIGHT_BROWSERS_PATH = "$DEV_CACHE\playwright"

# Prisma / Database
$env:DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/incubyte_events_dev?schema=public"

Write-Host "Development environment configured for this session."
Write-Host "NPM Cache: $env:npm_config_cache"
Write-Host "Temp Directory: $env:TEMP"
Write-Host "Playwright Path: $env:PLAYWRIGHT_BROWSERS_PATH"
Write-Host "Note: These changes are session-scoped and do not affect global system settings."
