# tools/exe-paketle.mjs çağırır: .ico dosyasındaki boyutları .exe'nin birinci simgesinin yerine yazar.
param([Parameter(Mandatory)][string]$Exe, [Parameter(Mandatory)][string]$Ico)
$ErrorActionPreference = "Stop"
Add-Type -TypeDefinition @"
using System; using System.Runtime.InteropServices;
public static class Simge {
  [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)] public static extern IntPtr BeginUpdateResource(string dosya, bool sil);
  [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)] public static extern bool UpdateResource(IntPtr h, IntPtr tur, IntPtr ad, ushort dil, byte[] veri, uint boy);
  [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)] public static extern bool EndUpdateResource(IntPtr h, bool vazgec);
}
"@
$b = [IO.File]::ReadAllBytes($Ico)
$adet = [BitConverter]::ToUInt16($b, 4)
$h = [Simge]::BeginUpdateResource($Exe, $false)
if ($h -eq [IntPtr]::Zero) { throw "exe açılamadı" }
# Grup kaydı .ico başlığıyla aynıdır; yalnızca dosyadaki yer yerine simge numarası yazılır (3: RT_ICON, 14: RT_GROUP_ICON).
$grup = New-Object IO.MemoryStream
$grup.Write($b, 0, 6)
for ($i = 0; $i -lt $adet; $i++) {
  $k = 6 + 16 * $i
  $boy = [BitConverter]::ToUInt32($b, $k + 8); $yer = [BitConverter]::ToUInt32($b, $k + 12)
  $veri = New-Object byte[] $boy; [Array]::Copy($b, $yer, $veri, 0, $boy)
  if (-not [Simge]::UpdateResource($h, [IntPtr]3, [IntPtr]($i + 1), 1033, $veri, $boy)) { throw "simge yazılamadı" }
  $grup.Write($b, $k, 12); $grup.Write([BitConverter]::GetBytes([uint16]($i + 1)), 0, 2)
}
$g = $grup.ToArray()
if (-not [Simge]::UpdateResource($h, [IntPtr]14, [IntPtr]1, 1033, $g, $g.Length)) { throw "simge grubu yazılamadı" }
if (-not [Simge]::EndUpdateResource($h, $false)) { throw "exe kaydedilemedi" }
