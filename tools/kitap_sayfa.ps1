# Kitap PDF'sinden sayfa resmi cikarir (Windows'un kendi PDF okuyucusu).
# powershell -ExecutionPolicy Bypass -File tools\kitap_sayfa.ps1 -Pdf <tam yol> -Out <klasor> -From 75 -To 90 [-Width 1100]
param([string]$Pdf,[string]$Out,[int]$From,[int]$To,[int]$Width=1100)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Data.Pdf.PdfDocument,Windows.Data.Pdf,ContentType=WindowsRuntime]
$null=[Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]
$m=[System.WindowsRuntimeSystemExtensions].GetMethods()|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1}
$asT=($m|?{$_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
$asA=@($m|?{$_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction'})[0]
function Wait-Op($o,$t){$k=$asT.MakeGenericMethod($t).Invoke($null,@($o));$k.Wait();$k.Result}
$f=Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($Pdf)) ([Windows.Storage.StorageFile])
$d=Wait-Op ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($f)) ([Windows.Data.Pdf.PdfDocument])
New-Item -ItemType Directory -Force $Out|Out-Null
for($i=$From;$i -le $To;$i++){
  $p=$d.GetPage($i-1);$st=New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
  $o=New-Object Windows.Data.Pdf.PdfPageRenderOptions;$o.DestinationWidth=$Width
  $asA.Invoke($null,@($p.RenderToStreamAsync($st,$o))).Wait()
  $r=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($st.GetInputStreamAt(0))
  $w=[IO.File]::Create((Join-Path $Out "s$i.png"));$r.CopyTo($w);$w.Close();$p.Dispose()
}
"$From-$To tamam"
