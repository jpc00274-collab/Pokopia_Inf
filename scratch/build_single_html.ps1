# C:\Users\qkrwu\OneDrive\Desktop\Pokopia_Inf\scratch\build_single_html.ps1

# Load pokemon.json with UTF8 encoding
$json = Get-Content -Raw -Encoding UTF8 -Path "c:\Users\qkrwu\OneDrive\Desktop\Pokopia_Inf\public\data\pokemon.json"

# Load HTML template
$htmlTemplate = Get-Content -Raw -Encoding UTF8 -Path "c:\Users\qkrwu\OneDrive\Desktop\Pokopia_Inf\scratch\index_template.html"

# Replace placeholder with actual JSON string
$finalHtml = $htmlTemplate.Replace("/* POKEMON_DATA_PLACEHOLDER */", $json)

# Save completed index.html to project root workspace
[System.IO.File]::WriteAllText("c:\Users\qkrwu\OneDrive\Desktop\Pokopia_Inf\index.html", $finalHtml, [System.Text.Encoding]::UTF8)

Write-Host "Single file standalone webapp (index.html) successfully created at workspace root!"
