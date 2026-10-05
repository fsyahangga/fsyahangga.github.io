<#
  localize-images.ps1
  Mengunduh semua gambar eksternal (<img src="https://...">) di index.html
  ke folder assets/ext/, lalu mengganti src-nya ke file lokal.

  Cara pakai (dari folder repo, di PowerShell):
      powershell -ExecutionPolicy Bypass -File tools\localize-images.ps1

  Aman dijalankan ulang: gambar yang sudah lokal dilewati.
  Gambar yang gagal diunduh tetap memakai URL lama (dicatat di layar).
#>

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$root     = Split-Path -Parent $PSScriptRoot
$htmlPath = Join-Path $root 'index.html'
$outDir   = Join-Path $root 'assets\ext'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$html = [System.IO.File]::ReadAllText($htmlPath, $utf8NoBom)

# Hanya tag <img>; script AdSense / GTM tidak disentuh
$found = [regex]::Matches($html, '<img\b[^>]*?\bsrc="(https?://[^"]+)"')
$urls = $found | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique

$sha  = [System.Security.Cryptography.SHA1]::Create()
$ua   = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36'
$ok = 0; $failed = @()

foreach ($rawUrl in $urls) {
    $url = [System.Net.WebUtility]::HtmlDecode($rawUrl)

    $hashBytes = $sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($url))
    $hash = ([System.BitConverter]::ToString($hashBytes) -replace '-', '').Substring(0, 8).ToLower()

    $uri  = [System.Uri]$url
    $base = [System.IO.Path]::GetFileNameWithoutExtension($uri.AbsolutePath)
    if ([string]::IsNullOrWhiteSpace($base)) { $base = $uri.Host }
    $base = ($base -replace '[^A-Za-z0-9_-]', '-')
    if ($base.Length -gt 40) { $base = $base.Substring(0, 40) }

    $tmp = Join-Path $outDir "$hash.download"
    try {
        $resp = Invoke-WebRequest -Uri $url -OutFile $tmp -PassThru -UseBasicParsing `
                    -UserAgent $ua -TimeoutSec 30 -Headers @{ 'Referer' = $uri.GetLeftPart('Authority') + '/' }
        $ctype = ("" + $resp.Headers['Content-Type']).ToLower()

        $ext = switch -Regex ($ctype) {
            'png'          { 'png'; break }
            'jpe?g'        { 'jpg'; break }
            'webp'         { 'webp'; break }
            'svg'          { 'svg'; break }
            'gif'          { 'gif'; break }
            'avif'         { 'avif'; break }
            default        { '' }
        }
        if ($ext -eq '') {
            $ext = [System.IO.Path]::GetExtension($uri.AbsolutePath).TrimStart('.').ToLower()
            if ($ext -notin @('png','jpg','jpeg','webp','svg','gif','avif')) {
                throw "bukan gambar (Content-Type: $ctype)"
            }
        }

        $name = "$base-$hash.$ext"
        $dest = Join-Path $outDir $name
        Move-Item -Force $tmp $dest

        $html = $html.Replace("src=`"$rawUrl`"", "src=`"assets/ext/$name`"")
        Write-Host "OK    $name" -ForegroundColor Green
        $ok++
    }
    catch {
        if (Test-Path $tmp) { Remove-Item -Force $tmp }
        Write-Host "GAGAL $url`n      $($_.Exception.Message)" -ForegroundColor Yellow
        $failed += $url
    }
}

[System.IO.File]::WriteAllText($htmlPath, $html, $utf8NoBom)

Write-Host ""
Write-Host "Selesai: $ok gambar dipindah ke assets/ext/, $($failed.Count) gagal." -ForegroundColor Cyan
if ($failed.Count -gt 0) {
    Write-Host "Yang gagal tetap memakai URL lama; unduh manual bila perlu." -ForegroundColor Cyan
}
