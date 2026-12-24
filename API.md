# API — Invitación Solange & Santiago

Contrato entre `boda-frontend` y `boda-backend`. Si algo de este archivo cambia, se cambia **en el mismo PR** que el código, y se avisa al otro.

---

## 1. Generalidades

| | |
|---|---|
| **URL base (producción)** | `/api` (el front la redirige al back con el rewrite de Vercel) |
| **URL base (local)** | `http://localhost:3000` |
| **Formato** | JSON en requests y responses (`Content-Type: application/json`) |
| **Fechas** | Texto ISO 8601, ej. `"2027-03-14T18:22:05.123Z"` |
| **IDs** | `_id` de MongoDB (texto de 24 caracteres hexadecimales) |
| **Autenticación (admin)** | Cookie `access_token` (JWT, httpOnly). El front la envía con `withCredentials: true` |

### Cookie de sesión del admin

| Propiedad | Valor |
|---|---|
| Nombre | `access_token` |
| `httpOnly` | `true` (JavaScript no puede leerla) |
| `secure` | `true` en producción, `false` en local |
| `sameSite` | `lax` |
| Duración | La de `JWT_EXPIRES_IN` (ej. `2h`) |

### Límites de envío (anti-spam)

Por dirección IP:

| Rutas | Límite |
|---|---|
| `POST /confirmaciones` | 20 cada 10 minutos |
| `POST /canciones` | 30 cada 10 minutos |
| `POST /autenticacion/login` | 5 cada 15 minutos |
| Resto | 100 por minuto |

- Cada ruta tiene su propio contador (bloquearse en canciones no afecta a confirmaciones).
- Cuentan **todos** los envíos, también los que fallan por validación (`400`) o duplicado (`409`).
- Los contadores viven en memoria: en producción el límite es aproximado.

Al superarlo: `429` con código `DEMASIADAS_SOLICITUDES`.

---

## 2. Formato de errores

**Todas** las respuestas de error tienen esta forma:

```json
{
  "statusCode": 409,
  "codigo": "CONFIRMACION_DUPLICADA",
  "mensaje": "Ya existe una confirmación a nombre de María con ese teléfono."
}
```

- `codigo`: **fijo**. El front decide qué mostrar según este campo, nunca según el texto de `mensaje`.
- `mensaje`: texto en español, pensado para mostrarse al usuario.
- Algunos errores agregan campos extra (`detalles`, `confirmacionExistente`); se indican en cada caso.

### Códigos

| `codigo` | HTTP | Cuándo |
|---|---|---|
| `DATOS_INVALIDOS` | 400 | Falla una validación. Incluye `detalles` (lista de textos). |
| `CREDENCIALES_INVALIDAS` | 401 | Usuario o contraseña incorrectos en el login. |
| `NO_AUTENTICADO` | 401 | Ruta de admin sin sesión o con sesión vencida. |
| `PLAZO_VENCIDO` | 403 | Se intenta confirmar después de la fecha límite (solo ruta pública). |
| `NO_ENCONTRADO` | 404 | El `id` no existe o no es válido. |
| `CONFIRMACION_DUPLICADA` | 409 | Ya existe una confirmación con el mismo nombre + teléfono. Incluye `confirmacionExistente`. |
| `DEMASIADAS_SOLICITUDES` | 429 | Se superó el límite de envíos. |
| `ERROR_INTERNO` | 500 | Error inesperado del servidor. |

Ejemplo de `DATOS_INVALIDOS`:

```json
{
  "statusCode": 400,
  "codigo": "DATOS_INVALIDOS",
  "mensaje": "Revisá los datos ingresados.",
  "detalles": [
    "El teléfono no es un número argentino válido.",
    "La cantidad de personas debe estar entre 1 y 10."
  ]
}
```

---

## 3. Modelos

### Restricciones (contadores)

```ts
type Restriccion = 'vegetariano' | 'vegano' | 'celiaco' | 'diabetes' | 'alergias';

type ContadoresRestricciones = Record<Restriccion, number>;
// ej: { "vegetariano": 0, "vegano": 1, "celiaco": 1, "diabetes": 0, "alergias": 0 }
```

- Enteros ≥ 0.
- Cada contador ≤ `cantidadPersonas`.
- Una persona puede sumar en más de un contador (ej. celíaca y diabética).
- No existe "carnívoro": quien no tiene restricción recibe el menú normal.

### Confirmación (lo que devuelve el back)

```json
{
  "_id": "6650f1c2a1b2c3d4e5f60718",
  "nombre": "María",
  "apellidoOGrupo": "Familia Fernández",
  "telefono": "5491123456789",
  "asiste": true,
  "cantidadPersonas": 4,
  "restricciones": { "vegetariano": 1, "vegano": 0, "celiaco": 1, "diabetes": 0, "alergias": 1 },
  "detalleAlergias": "Maní",
  "mensaje": "¡Felicidades!",
  "createdAt": "2027-03-14T18:22:05.123Z",
  "updatedAt": "2027-03-14T18:22:05.123Z"
}
```

- Si `asiste` es `false`: `cantidadPersonas` es `0`, todos los contadores en `0` y no hay `detalleAlergias`.
- `apellidoOGrupo`, `detalleAlergias` y `mensaje` pueden no venir (opcionales).
- `telefono` siempre viene **normalizado** (ver 3.1).

### Canción (lo que devuelve el back)

```json
{
  "_id": "6650f2d3a1b2c3d4e5f60719",
  "nombre": "Juan",
  "cancion": "Rayando el sol",
  "artista": "Maná",
  "link": "https://open.spotify.com/track/...",
  "createdAt": "2027-03-14T18:30:00.000Z"
}
```

### 3.1 Teléfono

- Solo números de **Argentina**.
- Se aceptan los formatos habituales: con o sin `+54`, `9`, `0`, `15`, espacios, guiones o paréntesis.
  - `11 2345-6789`, `011 15 2345-6789`, `(0351) 15-123-4567`, `+54 9 11 2345 6789`
- Después de limpiar, tiene que quedar el **código de área sin 0 + número sin 15 = 10 dígitos**.
- Se guarda y se devuelve en formato internacional para WhatsApp: `549` + 10 dígitos → `5491123456789`.
- Si no se puede normalizar: `400 DATOS_INVALIDOS`.

### 3.2 Nombre (para duplicados)

- Se guarda tal como lo escribió el invitado (recortado).
- Para comparar duplicados se usa una versión **normalizada**: minúsculas, sin tildes, espacios internos simples.
  - `"  María  José "` y `"maria jose"` → iguales.
- Hay duplicado si coinciden **nombre normalizado + teléfono normalizado**.

---

## 4. Rutas públicas

### `GET /salud`

Chequeo de estado.

**200**
```json
{ "estado": "ok" }
```

---

### `POST /canciones`

Sugerir una canción.

**Body**

| Campo | Tipo | Reglas |
|---|---|---|
| `nombre` | string | Obligatorio, 2 a 50 caracteres |
| `cancion` | string | Obligatorio, 1 a 100 caracteres |
| `artista` | string | Obligatorio, 1 a 100 caracteres |
| `link` | string | Opcional. URL `http`/`https`, hasta 300 caracteres |
| `sitioWeb` | string | Honeypot. Tiene que venir vacío o no venir |

```json
{
  "nombre": "Juan",
  "cancion": "Rayando el sol",
  "artista": "Maná",
  "link": "https://open.spotify.com/track/..."
}
```

**201**: la canción creada (modelo Canción).

**Errores**: `400 DATOS_INVALIDOS`, `429 DEMASIADAS_SOLICITUDES`.

> **Varias canciones**: para sugerir más de una, se envía **una por request**. El front, después de cada envío, pregunta "¿Querés sugerir otra?" y deja cargado el nombre.

> **Honeypot**: si `sitioWeb` viene con texto, el back responde `201` como si todo estuviera bien, **pero no guarda nada**. Así el bot no se entera de que fue detectado.

---

### `POST /confirmaciones`

Confirmar asistencia (o actualizar una confirmación existente).

**Body**

| Campo | Tipo | Reglas |
|---|---|---|
| `nombre` | string | Obligatorio, 2 a 50 caracteres |
| `apellidoOGrupo` | string | Opcional, hasta 60 caracteres |
| `telefono` | string | Obligatorio, número argentino (ver 3.1) |
| `asiste` | boolean | Obligatorio |
| `cantidadPersonas` | number | Obligatorio si `asiste`. Entero de 1 a 10 |
| `restricciones` | objeto | Opcional si `asiste` (si no viene, todo en 0). Contadores enteros ≥ 0 y ≤ `cantidadPersonas` |
| `detalleAlergias` | string | Obligatorio si `restricciones.alergias > 0`. Hasta 200 caracteres |
| `mensaje` | string | Opcional, hasta 500 caracteres |
| `reemplazar` | boolean | Opcional. `true` solo cuando el invitado eligió **Actualizar** en el modal de duplicado |
| `sitioWeb` | string | Honeypot. Tiene que venir vacío o no venir |

- Si `asiste` es `false`, el back **ignora** `cantidadPersonas`, `restricciones` y `detalleAlergias`.
- Si `restricciones.alergias` es `0`, el back ignora `detalleAlergias`.

```json
{
  "nombre": "María",
  "apellidoOGrupo": "Familia Fernández",
  "telefono": "11 2345-6789",
  "asiste": true,
  "cantidadPersonas": 4,
  "restricciones": { "vegetariano": 1, "vegano": 0, "celiaco": 1, "diabetes": 0, "alergias": 1 },
  "detalleAlergias": "Maní",
  "mensaje": "¡Felicidades!"
}
```

**201**: se creó una confirmación nueva.
**200**: se actualizó una existente (cuando vino `reemplazar: true`).

```json
{
  "accion": "creada",
  "confirmacion": { "...": "modelo Confirmación" }
}
```

`accion` es `"creada"` o `"actualizada"`.

**Errores**

- `400 DATOS_INVALIDOS`
- `403 PLAZO_VENCIDO`: después de `FECHA_LIMITE_CONFIRMACION`.
- `409 CONFIRMACION_DUPLICADA`: ya existe y **no** vino `reemplazar: true`. Incluye datos mínimos para el modal:

  ```json
  {
    "statusCode": 409,
    "codigo": "CONFIRMACION_DUPLICADA",
    "mensaje": "Ya existe una confirmación a nombre de María con ese teléfono.",
    "confirmacionExistente": {
      "nombre": "María",
      "apellidoOGrupo": "Familia Fernández",
      "asiste": true,
      "cantidadPersonas": 3
    }
  }
  ```

  El front muestra el modal **Cancelar / Actualizar**. Si elige Actualizar, reenvía **el mismo body** con `"reemplazar": true`.
- `429 DEMASIADAS_SOLICITUDES`

> **Honeypot**: igual que en canciones, si `sitioWeb` viene con texto, responde `201` sin guardar.

---

## 5. Autenticación del admin

### `POST /autenticacion/login`

**Body**
```json
{ "usuario": "admin", "password": "..." }
```

**200** + cookie `access_token`
```json
{ "usuario": "admin", "vence": "2027-03-14T20:22:05.000Z" }
```

**Errores**: `400 DATOS_INVALIDOS`, `401 CREDENCIALES_INVALIDAS` (mismo mensaje si falla el usuario o la contraseña), `429 DEMASIADAS_SOLICITUDES`.

### `POST /autenticacion/logout`

Borra la cookie.

**204** (sin contenido).

### `GET /autenticacion/autorizar` 🔒

Verifica que la sesión siga vigente (lo usa el guard del front al entrar a `/admin`).

**200**
```json
{ "usuario": "admin", "vence": "2027-03-14T20:22:05.000Z" }
```

**Errores**: `401 NO_AUTENTICADO`.

---

## 6. Rutas del admin 🔒

Todas requieren la cookie de sesión. Sin sesión: `401 NO_AUTENTICADO`.
**No** aplican la fecha límite ni el honeypot.

### `GET /admin/confirmaciones`

**200**: lista de Confirmaciones, de la más reciente a la más antigua.

> Los **posibles duplicados** (mismo `telefono` o mismo `apellidoOGrupo`) los calcula el front con esta lista.

### `GET /admin/canciones`

**200**: lista de Canciones, de la más reciente a la más antigua.

### `GET /admin/resumen`

**200**
```json
{
  "confirmaciones": 48,
  "asisten": { "confirmaciones": 42, "personas": 131 },
  "noAsisten": { "confirmaciones": 6 },
  "menus": {
    "vegetariano": 12,
    "vegano": 3,
    "celiaco": 5,
    "diabetes": 2,
    "alergias": 4,
    "normalEstimado": 105
  },
  "canciones": 37
}
```

- Solo cuentan las confirmaciones que asisten.
- `normalEstimado` = cantidad de **menús normales** (personas sin ninguna restricción) = personas que asisten − suma de los 5 contadores. Ejemplo: 16 personas y 7 con restricciones → 9 menús normales + 7 especiales.
- Es "estimado" porque si una persona suma en dos contadores (ej. celíaca y diabética), cuenta dos veces en los especiales: el número real de menús normales puede ser un poco **mayor**, nunca menor. Nunca es negativo.

### `POST /admin/confirmaciones`

Agregar una confirmación desde el panel.

**Body**: igual que `POST /confirmaciones`. Si vienen `reemplazar` o `sitioWeb`, se ignoran.

**201**: la Confirmación creada.

**Errores**: `400 DATOS_INVALIDOS`, `409 CONFIRMACION_DUPLICADA` (el admin edita la existente).

### `PUT /admin/confirmaciones/:id`

Reemplazar **todos** los datos de una confirmación. El panel edita con el mismo formulario de la página, precargado, y envía **el formulario completo** (no solo lo que cambió). Mismas reglas y validaciones que `POST /confirmaciones`; no aplica la fecha límite.

```json
{
  "nombre": "María",
  "apellidoOGrupo": "Familia Fernández",
  "telefono": "11 2345-6789",
  "asiste": true,
  "cantidadPersonas": 3,
  "restricciones": { "vegetariano": 1, "vegano": 0, "celiaco": 0, "diabetes": 0, "alergias": 0 },
  "mensaje": "¡Felicidades!"
}
```

- Los campos opcionales que no se envían quedan **borrados** (ej. si antes tenía `mensaje` y ahora no viene, se elimina).
- Se mantienen el `_id` y el `createdAt`; cambia el `updatedAt`.

**200**: la Confirmación actualizada.

**Errores**: `400 DATOS_INVALIDOS`, `404 NO_ENCONTRADO` (también si el id tiene un formato inválido), `409 CONFIRMACION_DUPLICADA` (si el nuevo nombre + teléfono coincide con **otra** confirmación).

### `DELETE /admin/confirmaciones/:id`

**204** (sin contenido). No se puede deshacer: el panel pide confirmación antes.
**Errores**: `404 NO_ENCONTRADO` (también si el id tiene un formato inválido).

### `DELETE /admin/canciones/:id`

**204** (sin contenido).
**Errores**: `404 NO_ENCONTRADO` (también si el id tiene un formato inválido).

---

## 7. Resumen de rutas

| Método | Ruta | Acceso | Éxito |
|---|---|---|---|
| GET | `/salud` | Público | 200 |
| POST | `/canciones` | Público | 201 |
| POST | `/confirmaciones` | Público | 201 / 200 |
| POST | `/autenticacion/login` | Público | 200 |
| POST | `/autenticacion/logout` | Público | 204 |
| GET | `/autenticacion/autorizar` | Admin | 200 |
| GET | `/admin/confirmaciones` | Admin | 200 |
| GET | `/admin/canciones` | Admin | 200 |
| GET | `/admin/resumen` | Admin | 200 |
| POST | `/admin/confirmaciones` | Admin | 201 |
| PUT | `/admin/confirmaciones/:id` | Admin | 200 |
| DELETE | `/admin/confirmaciones/:id` | Admin | 204 |
| DELETE | `/admin/canciones/:id` | Admin | 204 |
