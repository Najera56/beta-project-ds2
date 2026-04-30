$body = @{
    customer_name = "Juan Pérez"
    items = @(
        @{
            product_id = 1
            quantity = 2
            unit_price = 25.00
            subtotal = 50.00
        },
        @{
            product_id = 6
            quantity = 1
            unit_price = 45.00
            subtotal = 45.00
        }
    )
    total = 95.00
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri 'http://localhost:3000/orders' -Method POST -ContentType 'application/json' -Body $body
$response | ConvertTo-Json
