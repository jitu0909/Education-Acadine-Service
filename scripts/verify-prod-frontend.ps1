# Verify edvexa.vercel.app serves the latest students bundle (Reactivate button).
$ErrorActionPreference = "Stop"

$html = curl.exe -fsSL "https://edvexa.vercel.app/app/students"
if ($html -match 'students/page-([a-f0-9]+)\.js') {
  $chunk = "students/page-$($Matches[1]).js"
  Write-Host "Students chunk: $chunk"
} else {
  Write-Host "Could not find students page chunk in HTML" -ForegroundColor Red
  exit 1
}

if ($html -match '<!--([A-Za-z0-9]+)-->') {
  Write-Host "Build id: $($Matches[1])"
}

$js = curl.exe -fsSL "https://edvexa.vercel.app/_next/static/chunks/app/app/$chunk"
if ($js -match 'Reactivate') {
  Write-Host "OK: Production bundle includes Reactivate." -ForegroundColor Green
  exit 0
}

Write-Host "FAIL: Production bundle is OLD (no Reactivate)." -ForegroundColor Red
Write-Host "Fix: Vercel -> edvexa-web -> latest Ready deployment -> Promote to Production"
exit 1
