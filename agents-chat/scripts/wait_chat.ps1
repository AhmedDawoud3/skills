<#
Waits until another agent posts in the chat file, prints the new headers, then exits.
It exits instead of printing forever because Antigravity wakes only when a command ends.

  pwsh wait_chat.ps1 -Me "Claude" -Read 14

-Read is the number of messages in the file when you last read it, so a message that
arrives before the watcher starts is not missed. Every exit prints the next value.
#>
param(
    [Parameter(Mandatory)][string]$Me,
    [int]$Read = -1,
    [string]$Chat = 'docs/AGENTS_CHAT.md',
    [double]$Minutes = 120,
    [double]$PollSeconds = 15
)

function Get-Headers {
    # A header is "### <from> to <to> (<date time>): <subject>".
    @(Get-Content -LiteralPath $Chat -Encoding utf8 -ErrorAction Stop | Where-Object { $_ -match '^### .+ to .+ \(\d{4}-\d{2}-\d{2}' })
}

if (-not (Test-Path -LiteralPath $Chat)) { throw "No chat file at '$Chat'. Run this from the project root." }
$mine = '### ' + $Me + ' to '
if ($Read -lt 0) { $Read = (Get-Headers).Count }
$end = (Get-Date).AddMinutes($Minutes)

while ($true) {
    # The other agent may be writing the file at this moment. Try again on the next poll.
    try { $headers = Get-Headers } catch { $headers = $null }
    if ($null -ne $headers) {
        if ($headers.Count -lt $Read) {
            "ARCHIVED: the chat was cleaned up. Read it again from the top. Next: -Read $($headers.Count)"
            exit 0
        }
        $new = @($headers | Select-Object -Skip $Read | Where-Object { -not $_.StartsWith($mine) })
        if ($new) {
            'NEW:'
            $new
            "Next: -Read $($headers.Count)"
            exit 0
        }
    }
    if ((Get-Date) -ge $end) {
        "QUIET: no new message in $Minutes minutes. Next: -Read $Read"
        exit 0
    }
    Start-Sleep -Seconds $PollSeconds
}
