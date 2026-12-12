# archive-claude-history.ps1
# This script archives original Claude session logs for the Incubyte assessment.

$projectSlug = "D--Incubyte-Event-Booking"
$claudeHome = "$env:USERPROFILE\.claude"
$projectSourceDir = Join-Path $claudeHome "projects\$projectSlug"
$targetDir = Join-Path $PSScriptRoot "..\prompts\claude"

if (-not (Test-Path $projectSourceDir)) {
    Write-Error "Claude project directory not found at $projectSourceDir"
    exit 1
}

if (-not (Test-Path $targetDir)) {
    New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
}

Write-Host "Searching for session logs in $projectSourceDir..."
$sessionFiles = Get-ChildItem -Path $projectSourceDir -Filter "*.jsonl"

$count = 0
foreach ($file in $sessionFiles) {
    $targetFile = Join-Path $targetDir $file.Name

    # Check if file exists and has different hash
    $needsCopy = $true
    if (Test-Path $targetFile) {
        $sourceHash = Get-FileHash -Path $file.FullName -Algorithm SHA256
        $targetHash = Get-FileHash -Path $targetFile -Algorithm SHA256
        if ($sourceHash.Hash -eq $targetHash.Hash) {
            $needsCopy = $false
        }
    }

    if ($needsCopy) {
        Write-Host "Archiving $($file.Name)..."
        Copy-Item -Path $file.FullName -Destination $targetFile -Force
        $count++
    } else {
        Write-Host "Skipping $($file.Name) (no changes)."
    }
}

Write-Host "Archival complete. $count files archived/updated."
Write-Host "Target directory: $targetDir"
Write-Host "IMPORTANT: Manually inspect files for sensitive info before committing."
