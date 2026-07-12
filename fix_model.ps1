$major = 3
$model = "gemini-$major.5-flash"
Write-Host "Setting model to: $model"
(Get-Content 'src\app\api\explain\route.ts' -Raw) -replace 'gemini-1\.5-flash', $model | Set-Content 'src\app\api\explain\route.ts'
(Get-Content 'src\app\api\explain-gemini\route.ts' -Raw) -replace 'gemini-1\.5-flash', $model | Set-Content 'src\app\api\explain-gemini\route.ts'
Write-Host "Done. Current model strings:"
Select-String 'model: ' 'src\app\api\explain\route.ts','src\app\api\explain-gemini\route.ts'
