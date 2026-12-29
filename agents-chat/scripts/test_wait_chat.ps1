# Checks wait_chat.ps1 on a scratch file. Run: pwsh scripts/test_wait_chat.ps1
$ErrorActionPreference = 'Stop'
$script = Join-Path $PSScriptRoot 'wait_chat.ps1'
$chat = Join-Path ([IO.Path]::GetTempPath()) "wait_chat_$PID.md"
$a = '### Claude to Antigravity (2026-01-01 10:00): split'
$b = '### Antigravity to Claude (2026-01-01 10:05): موافق'
$c = '### Claude (net) to all (2026-01-01 10:06): net is up'

function Assert-Run($Name, $Lines, $Options, $Expected) {
    Set-Content -LiteralPath $chat -Value $Lines -Encoding utf8
    $out = (& $script -Chat $chat -Minutes 0.01 -PollSeconds 0.1 @Options) -join "`n"
    if ($out -notlike $Expected) { throw "$Name failed. Expected '$Expected', got: $out" }
    "ok: $Name"
}

try {
    Assert-Run 'message posted before start is found' @($a, 'text', $b) @{ Me = 'Claude'; Read = 1 } "NEW:*موافق*-Read 2"
    Assert-Run 'own message is ignored' @($a) @{ Me = 'Claude'; Read = 0 } 'QUIET*'
    Assert-Run 'second Claude counts as another agent' @($a, $c) @{ Me = 'Claude'; Read = 1 } 'NEW:*(net)*-Read 2'
    Assert-Run 'nothing new' @($a, $b) @{ Me = 'Claude' } 'QUIET*-Read 2'
    Assert-Run 'cleaned chat' @($a) @{ Me = 'Claude'; Read = 9 } 'ARCHIVED*-Read 1'

    Set-Content -LiteralPath $chat -Value $a -Encoding utf8
    $job = Start-ThreadJob { & $using:script -Chat $using:chat -Me Claude -Minutes 0.5 -PollSeconds 0.1 }
    Start-Sleep -Milliseconds 500
    Add-Content -LiteralPath $chat -Value $b -Encoding utf8
    if (-not (Wait-Job $job -Timeout 10)) { throw 'live message did not end the wait' }
    if ((Receive-Job $job) -join ' ' -notlike 'NEW:*-Read 2') { throw 'live message was not printed' }
    'ok: live message ends the wait'
}
finally { Remove-Item -LiteralPath $chat -ErrorAction SilentlyContinue }
