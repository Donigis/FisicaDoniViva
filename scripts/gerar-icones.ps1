# Gera os PNGs de origem do ícone e da tela de abertura em celular/assets.
# O GitHub Actions usa esses arquivos (via @capacitor/assets) para criar todos os tamanhos do Android.
# Uso: powershell -ExecutionPolicy Bypass -File scripts/gerar-icones.ps1
Add-Type -AssemblyName System.Drawing

$saida = Join-Path $PSScriptRoot '..\assets'
New-Item -ItemType Directory -Force $saida | Out-Null

$fundo  = [System.Drawing.ColorTranslator]::FromHtml('#141d1a')
$tinta  = [System.Drawing.ColorTranslator]::FromHtml('#e6eee8')
$acento = [System.Drawing.ColorTranslator]::FromHtml('#1e88d6')

function Write-Logo($g, [float]$cx, [float]$cy, [float]$raio) {
  # Mesmo desenho do logo do site (viewBox 40x40: círculo r=18, elipse 18x7 girada -30°, núcleo r=4)
  $k = $raio / 18.0
  $traco = 2.2 * $k
  $penTinta  = New-Object System.Drawing.Pen($tinta, $traco)
  $penAcento = New-Object System.Drawing.Pen($acento, $traco)
  $g.DrawEllipse($penTinta, $cx - $raio, $cy - $raio, 2 * $raio, 2 * $raio)
  $estado = $g.Save()
  $g.TranslateTransform($cx, $cy)
  $g.RotateTransform(-30)
  $g.DrawEllipse($penAcento, -$raio, -7 * $k, 2 * $raio, 14 * $k)
  $g.Restore($estado)
  $pincel = New-Object System.Drawing.SolidBrush($acento)
  $g.FillEllipse($pincel, $cx - 4 * $k, $cy - 4 * $k, 8 * $k, 8 * $k)
  $penTinta.Dispose(); $penAcento.Dispose(); $pincel.Dispose()
}

function New-Imagem([int]$lado, [bool]$comFundo, [float]$fracaoLogo, [string]$nome) {
  $bmp = New-Object System.Drawing.Bitmap($lado, $lado, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  if ($comFundo) { $g.Clear($fundo) } else { $g.Clear([System.Drawing.Color]::Transparent) }
  if ($fracaoLogo -gt 0) { Write-Logo $g ($lado / 2) ($lado / 2) ($lado * $fracaoLogo / 2) }
  $g.Dispose()
  $bmp.Save((Join-Path $saida $nome), [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Output "gerado: $nome"
}

New-Imagem 1024 $true  0.70 'icon-only.png'        # ícone comum
New-Imagem 1024 $false 0.50 'icon-foreground.png'  # ícone adaptativo (frente, dentro da zona segura)
New-Imagem 1024 $true  0    'icon-background.png'  # ícone adaptativo (fundo)
New-Imagem 2732 $true  0.22 'splash.png'           # tela de abertura
New-Imagem 2732 $true  0.22 'splash-dark.png'      # tela de abertura (modo escuro)
