# Registers (or re-registers) the daily scheduled task that runs the scraper.
# Run after a fresh Windows install:  pwsh -File scripts\register-task.ps1
param(
    [string]$TaskName = "bh-scrape",
    [string]$At = "6:00PM"
)

$runner = Join-Path $PSScriptRoot "run.cmd"
$workDir = Join-Path (Split-Path $PSScriptRoot -Parent) "src"

$action = New-ScheduledTaskAction -Execute "cmd.exe" -Argument "/c `"$runner`"" -WorkingDirectory $workDir
$trigger = New-ScheduledTaskTrigger -Daily -At $At
# StartWhenAvailable: if the PC was off/asleep at the scheduled time, run as soon as it's back.
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 1)

Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings `
    -Description "Download daycare daily report photos from Gmail (C:\git\bh-scrape)" -Force | Out-Null

Write-Host "Registered '$TaskName' to run daily at $At (runs only when you're logged on)."
