# Estado de la validacion

## Comprobaciones realizadas

- Siete pruebas automatizadas pasaron con Node.js 22.16.0, incluyendo integracion HTTP y WebSocket con datos ficticios.
- Revision de sintaxis del servidor, receptor y adaptador de tracking completada.
- git diff --check sin errores.
- npm install completo tras retirar react-export-excel, dependencia sin uso que requeria acceso Git SSH.
- npm run build completo. Vite reporta un bundle JavaScript de aproximadamente 1,27 MB y recomienda dividirlo.

## Alcance de las pruebas

Los tests usan un cliente MQTT simulado. Comprueban un procesamiento por publicacion con cinco observadores, ejecucion secuencial, recuperacion tras error, descarte de publicaciones retenidas, limite de cola y agrupacion de consultas concurrentes.

No prueban un broker real, SQL Server, gateways fisicos ni navegadores reales. No demuestran idempotencia frente a reentregas de MQTT.

## Rendimiento

La version original tiene dos intervalos HTTP de 500 ms. Eso equivale por configuracion a cuatro consultas por segundo y por cliente, sin contar otras peticiones. Esta cifra se obtiene del codigo y no es una medicion de carga.

La mejora retira ambos intervalos y actualiza por eventos WebSocket. Falta medir antes y despues con la misma secuencia de mensajes, cantidad de clientes y base de datos. Registrar mensajes MQTT, escrituras SQL, solicitudes HTTP, latencia y uso de CPU. No publicar porcentajes de mejora sin esta medicion.

## Pendiente antes de produccion

Validar la conexion con broker y base, autenticacion, permisos, idempotencia persistente, recuperacion ante fallos y comportamiento de multiples clientes.

## Resultado de la demo

La prueba de integracion conecta cinco clientes WebSocket reales al servidor HTTP local. Una deteccion simulada incrementa el almacenamiento una vez y los cinco clientes reciben el aviso. Tambien verifica reinicio, estructura del historial, exportacion XLSX y bloqueo de escrituras administrativas.

El navegador cargo el dashboard y mostro personas ficticias. Se corrigieron despues los nombres de areas y la ruta de exportacion. La verificacion visual final se interrumpio al detectar interaccion del usuario con Brave. Las pruebas HTTP/WebSocket y la compilacion posteriores a esas correcciones pasaron.

La demo no requiere validar equipos reales para utilizarse como demostracion de portafolio. La conexion con infraestructura real queda fuera del alcance de esta simulacion.
