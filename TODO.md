# TODO - Proyecto COFFEE CONNECT Kiosco ✅ [COMPLETADO]

## 1. ✅ Verificar/Eliminar duplicados [COMPLETADO]
- [x] Revisar database.sql y setup-db.js (ya tiene dedupe UNIQUE + INSERT IGNORE)
- [x] Agregar DISTINCT en controllers como seguridad extra
- [x] Frontend dedupe en Kiosk.tsx filteredProducts

## 2. ✅ Agregar campo Mesa obligatorio en Carrito [COMPLETADO]
- [x] Editar Kiosk.tsx: agregar state tableNumber, validar, pasar a Cart, modificar customer_name
- [x] Editar Cart.tsx: input números-only, validación UI, error message
- [x] Cambiar título a "COFFEE CONNECT"

## 3. ✅ Simplificar código y comentarios español [COMPLETADO]
- [x] Remover console.log excesivos
- [x] Simplificar lógica cart si posible
- [x] Todos comentarios en español

## 4. ✅ Test [COMPLETADO]
- [x] npm run dev frontend
- [x] Probar mesa input, confirm order
- [x] Verificar no duplicados en UI
