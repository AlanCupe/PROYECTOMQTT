# Seguimiento de personal con beacons y MQTT

## [Abrir demo interactiva](https://alancupe.github.io/PROYECTOMQTT/)

La demo de GitHub Pages usa datos ficticios y eventos locales del navegador. No ejecuta Node.js, SQL Server ni una conexion MQTT/WebSocket real. El modo completo con backend se conserva en este repositorio.

Proyecto desarrollado por Alan Diego Cupe Soto. Integra lecturas de gateways y beacons BLE, registro de personas, asignación de dispositivos a áreas e historial de entradas y salidas.

## Tecnologías

React 18, React Router, Node.js, Express, MQTT sobre TCP o WebSocket y SQL Server. Las actualizaciones de la interfaz se anuncian mediante WebSocket.

## Arquitectura de la mejora

```mermaid
flowchart LR
    B[Beacons BLE] --> G[Gateways]
    G --> M[Broker MQTT]
    M --> S[Receptor único en Node.js]
    S --> D[(SQL Server)]
    S -->|Aviso WebSocket| R[Clientes React]
    R -->|Consulta al recibir cambios| S
```

La versión inicial conectaba cada navegador al broker y reenviaba las detecciones al backend. Varios navegadores podían provocar escrituras duplicadas. Esta rama mueve la recepción al servidor, procesa los mensajes secuencialmente y retira el ingreso HTTP utilizado por los navegadores.

Los clientes cargan datos al entrar, al reconectar y al recibir eventos. Se eliminaron los intervalos de 500 ms de eventos y gateways. El temporizador de reconexión WebSocket solo funciona cuando se pierde la conexión.

## Ejecución local

1. Instalar Node.js 22 y disponer de SQL Server y un broker MQTT.
2. Ejecutar `npm install`.
3. Copiar `.env.example` a `.env` y configurar la base de datos, el broker y los temas de los gateways autorizados.
4. Revisar `SQLSERVER.sql` y preparar una base de datos de demostración. Revisar el script antes de ejecutarlo sobre cualquier base existente.
5. Ejecutar `npm run build` y `npm start`. La interfaz se sirve desde el mismo servidor.
6. Para desarrollar la interfaz, ejecutar tambión `npm run dev`. Vite redirige API y WebSocket al puerto 3000.

`MQTT_TOPICS` acepta temas separados por comas, por ejemplo `/gw/demo/status`. Configurar las MAC reales de los dispositivos de prueba. Iniciar una sola instancia del backend receptor.

## Verificación

`npm test` comprueba el receptor con un cliente MQTT simulado. `npm run build` comprueba la compilación del frontend.

La aceptación con hardware requiere comprobar que se reciben datos sin navegadores abiertos, que cinco navegadores no multiplican las escrituras y que la recepción se recupera tras una desconexión. Estas pruebas no se sustituyen por los tests unitarios.

## L?mites actuales

- La aplicación conserva rutas administrativas sin una capa completa de autenticación y autorización. Preparar esa capa antes de publicar una instancia con datos reales.
- La corrección evita duplicados provocados por múltiples navegadores. Falta idempotencia persistente para reentregas MQTT y despliegues con múltiples receptores.
- Se ignoran publicaciones retenidas para evitar registrar estados históricos como detecciones nuevas.
- La cola tiene un máximo de 1000 mensajes pendientes. Al superarlo se registra un error y se descarta el mensaje. No hay cola durable.
- Las escrituras actuales no forman una transacción global por mensaje. Revisar integridad y recuperación antes de usar reintentos automáticos.
- Cada publicación procesada anuncia una posible actualización. Falta reducir los avisos a cambios relevantes y optimizar las consultas SQL con mediciones.
- No se ha realizado una auditoría de seguridad ni una validación de producción.

## Presentación en el portafolio

Desarrollo independiente de un sistema de seguimiento de personal con React, Express, MQTT y SQL Server. Registro de dispositivos y áreas, historial de eventos e integración de datos de gateways BLE.

El caso técnico explica la duplicación causada por conexiones MQTT en cada navegador y la migración de la recepción al backend. Publicar resultados de rendimiento únicamente después de medirlos.

Usar datos ficticios, capturas sin información de clientes y una base aislada. El repositorio histórico incluía un archivo `.env`. Dejar de versionarlo no elimina versiones anteriores. Cambiar credenciales reales que hayan sido publicadas antes de compartir una demostración.
El estado de los gateways vence con un temporizador puntual basado en LastHeartbeat, sin consultas de red repetitivas.

Se retiro react-export-excel porque no se usa en src y su dependencia Git por SSH impedia instalar el proyecto. Se conservan exceljs y xlsx utilizados por la aplicacion.

## Demo con datos ficticios

Ejecutar `npm install`, `npm run build` y `npm run demo`. Abrir http://127.0.0.1:3100.

No se necesita .env, SQL Server ni broker MQTT. El boton Simular deteccion genera un evento en el servidor y WebSocket actualiza los navegadores abiertos. Abrir dos ventanas y comprobar que el contador sube una sola vez por pulsacion. Reiniciar demo restaura los datos iniciales.

La demo utiliza el mismo receptor secuencial con un transporte MQTT simulado y un almacenamiento en memoria. No comprueba el controlador SQL ni una conexion MQTT real. Incluye tres personas ficticias y dos zonas. Los formularios administrativos son de solo lectura y los datos desaparecen al reiniciar el proceso. Los identificadores de evento de la demo evitan repeticiones en memoria. Esa proteccion aun no se implementa de forma persistente en produccion.

Para generar la demo de GitHub Pages, ejecutar `npm run build:pages`. Se publica el contenido de dist en la rama gh-pages.
