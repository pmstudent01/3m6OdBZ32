$files = @(
    @{ path = 'postman/collections/Vehicle Service Collection/Create a vehicle.request.yaml'; status = 201 },
    @{ path = 'postman/collections/Vehicle Service Collection/Get all vehicles.request.yaml'; status = 200 },
    @{ path = 'postman/collections/Vehicle Service Collection/Retrieve a vehicle.request.yaml'; status = 200 },
    @{ path = 'postman/collections/Vehicle Service Collection/Update a collection.request.yaml'; status = 200 },
    @{ path = 'postman/collections/Vehicle Service Collection/Delete a vehicle.request.yaml'; status = 204 }
)

foreach ($file in $files) {
    $content = [System.IO.File]::ReadAllText($file.path)
    $status = $file.status
    $insert = "tests:`r`n  script: |-`r`n    pm.test(`"Status code is $status`", function () {`r`n      pm.response.to.have.status($status);`r`n    });`r`n"
    $newContent = $content -replace 'examples:', ($insert + 'examples:')
    [System.IO.File]::WriteAllText($file.path, $newContent)
    Write-Host "Updated: $($file.path)"
}
