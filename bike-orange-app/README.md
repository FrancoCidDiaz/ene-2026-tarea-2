# Bike Orange Tour App — Prototipo funcional (Subtarea 2B)

Aplicación web responsiva hecha en **React 18 + Vite**, con datos de prueba (mock). No necesita backend: los datos se guardan en el navegador (localStorage).

## Cómo ejecutarla

```bash
npm install      # solo la primera vez
npm run dev      # abre http://localhost:5173
npm test         # ejecuta las 51 pruebas automáticas
npm run build    # genera la versión publicable en /dist
```

## Cuentas de prueba (contraseña `demo123`)

| Cuenta | Rol | Qué muestra |
|---|---|---|
| turista@demo.cl | Turista (idioma inglés) | Rutas típicas, contenido en inglés |
| ciudadano@demo.cl | Ciudadano | "Descubre tu ciudad", lugares ocultos |
| operador@demo.cl | Operador "Santiago Pedalea" | Panel de gestión con su marca |
| admin@demo.cl | Gerencia Bike Orange | Reportes y estadísticas |

En la pantalla de inicio hay botones de acceso rápido para cada cuenta. En **Perfil → Restablecer datos de demostración** se vuelve al estado inicial.

## Requerimientos funcionales y dónde se cumplen

| RF | Pantalla | Pruebas |
|---|---|---|
| RF-01 Registro y perfil | Inicio de sesión / Crear cuenta / Google → Perfil | `src/test/rf01-registro.test.jsx` |
| RF-02 Rutas personalizadas | Rutas (tiempo disponible, punto de partida) | `rf02-rutas.test.jsx` |
| RF-03 Navegación guiada | Ruta → Iniciar navegación (GPS simulado) | `rf03-navegacion.test.jsx` |
| RF-04 Contenido interactivo | Lugar: imágenes, texto ES/EN, audioguía, dato histórico | `rf04-contenido.test.jsx` |
| RF-05 Reserva y pago | Reservar: mapa de estaciones, bicicleta o tour, pago | `rf05-reservas.test.jsx` |
| RF-06 Descubrimiento | Descubre (lugares no visitados y ocultos) | `rf06-descubre.test.jsx` |
| RF-07 Gamificación | Logros: puntos, insignias, km, CO₂; check-in a menos de 150 m | `rf07-gamificacion.test.jsx` |
| RF-08 Valoración | Opiniones en lugares, rutas y tours (Mis reservas) | `rf08-valoracion.test.jsx` |
| RF-09 Gestión de operadores | Panel del operador: rutas, lugares, tours, marca | `rf09-operadores.test.jsx` |
| RF-10 Asistencia y seguridad | Botón SOS (en todas las pantallas) e incidencias | `rf10-seguridad.test.jsx` |
| RF-11 Reportes | Panel de gerencia con filtro por fechas | `rf11-reportes.test.jsx` |

## Qué está simulado en el prototipo

- **GPS:** la posición avanza con el botón "Avanzar (simular GPS)" o con "Recorrido automático".
- **Mapa:** esquema propio en SVG (no requiere internet ni claves de API).
- **Pago:** Webpay simulado (valida el formato de la tarjeta; no hay cobro real). Tarjeta de prueba: `4051 8856 0044 6623`, `12/28`, `123`.
- **Inicio de sesión con Google:** simulado con una cuenta de invitado.
- **Audioguía:** usa la síntesis de voz del navegador (Web Speech API).
- **Imágenes:** ilustraciones de colores en lugar de fotos.

En una versión productiva estas piezas se reemplazarían por un backend con base de datos, la API de mapas (Leaflet/OpenStreetMap), Webpay Plus y OAuth de Google.
