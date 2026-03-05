# Guía Completa: Sistema de Códigos para Entidades

## 📋 Índice
1. [¿Cómo funciona?](#cómo-funciona)
2. [Crear un código para una entidad](#crear-un-código)
3. [Ver todas las entidades](#ver-entidades)
4. [Ver usuarios de una entidad](#ver-usuarios)
5. [Desactivar un código](#desactivar-código)
6. [Proceso de venta](#proceso-de-venta)
7. [Plantillas de comunicación](#plantillas)

---

## 🔧 ¿Cómo funciona? {#cómo-funciona}

1. **Tú vendes una licencia** a un centro/entidad
2. **Creas un código único** para ellos (ej: `AURORA2025`)
3. **Les envías el código** junto con las instrucciones
4. **Sus usuarios se registran** usando ese código
5. **Automáticamente**:
   - Quedan vinculados a la entidad
   - NO ven la opción de reservar sesiones contigo
   - Tú puedes ver cuántos usuarios tienen

---

## 🆕 Crear un código para una entidad {#crear-un-código}

### Usando la terminal (curl)

```bash
curl -X POST "https://therapy-music-test.preview.emergentagent.com/api/admin/entity-codes?admin_key=DCC_ADMIN_2025" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nombre del Centro",
    "code": "CODIGO2025",
    "max_users": 50,
    "contact_email": "email@centro.com",
    "notes": "Notas sobre el centro"
  }'
```

### Parámetros:
| Campo | Descripción | Obligatorio |
|-------|-------------|-------------|
| name | Nombre del centro (ej: "Centro Aurora") | ✅ Sí |
| code | Código de acceso (ej: "AURORA2025") | ✅ Sí |
| max_users | Máximo usuarios permitidos | No (default: 100) |
| valid_until | Fecha expiración formato ISO (ej: "2025-12-31") | No |
| contact_email | Email de contacto del centro | No |
| notes | Notas internas | No |

### Ejemplo real:
```bash
curl -X POST "https://therapy-music-test.preview.emergentagent.com/api/admin/entity-codes?admin_key=DCC_ADMIN_2025" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Centro de Rehabilitación Aurora",
    "code": "AURORA2025",
    "max_users": 50,
    "valid_until": "2025-12-31",
    "contact_email": "direccion@centroaurora.es",
    "notes": "Pago anual de 500€ - renovación enero 2026"
  }'
```

---

## 📋 Ver todas las entidades {#ver-entidades}

```bash
curl "https://therapy-music-test.preview.emergentagent.com/api/admin/entity-codes?admin_key=DCC_ADMIN_2025"
```

Esto te muestra:
- Nombre de cada entidad
- Código asignado
- Usuarios actuales / Máximo permitido
- Si está activo o no
- Fecha de creación

---

## 👥 Ver usuarios de una entidad {#ver-usuarios}

```bash
curl "https://therapy-music-test.preview.emergentagent.com/api/admin/entity-codes/[ID_ENTIDAD]/users?admin_key=DCC_ADMIN_2025"
```

Reemplaza `[ID_ENTIDAD]` con el ID que obtuviste al crear el código.

---

## ❌ Desactivar un código {#desactivar-código}

Si una entidad no renueva o quieres revocar acceso:

```bash
curl -X PUT "https://therapy-music-test.preview.emergentagent.com/api/admin/entity-codes/[ID_ENTIDAD]?admin_key=DCC_ADMIN_2025&is_active=false"
```

Los usuarios existentes seguirán funcionando, pero NO podrán registrarse nuevos usuarios con ese código.

---

## 💰 Proceso de Venta {#proceso-de-venta}

### Precios sugeridos:

| Plan | Usuarios | Precio sugerido |
|------|----------|-----------------|
| Básico | Hasta 25 usuarios | 300€/año |
| Estándar | Hasta 50 usuarios | 500€/año |
| Premium | Hasta 100 usuarios | 800€/año |
| Ilimitado | Sin límite | Consultar |

### Pasos:

1. **Contacto inicial** → La entidad muestra interés
2. **Demostración** → Les muestras la app y sus beneficios
3. **Propuesta** → Envías presupuesto según número de usuarios
4. **Pago** → Recibes el pago (transferencia, Bizum, factura)
5. **Crear código** → Generas el código con el comando de arriba
6. **Entrega** → Envías el código e instrucciones a la entidad
7. **Seguimiento** → Revisas uso mensualmente

### Métodos de cobro:
- **Transferencia bancaria** → Más profesional
- **Bizum** → Rápido para importes pequeños
- **Factura** → Si la entidad lo requiere
- **Stripe** (futuro) → Para automatizar cobros

---

## 📧 Plantillas de Comunicación {#plantillas}

### Email para enviar el código a la entidad:

```
Asunto: Tu código de acceso a "Del Consumo a la Conciencia"

Hola [Nombre],

¡Gracias por confiar en nuestra aplicación!

Aquí tienes el código de acceso para tu centro:

📱 CÓDIGO: [CODIGO2025]

Instrucciones para tus usuarios:
1. Descargar la app "Del Consumo a la Conciencia"
2. Al registrarse, seleccionar "Entidad / Centro"
3. Introducir el código: [CODIGO2025]
4. Completar el registro

Con este código pueden registrarse hasta [X] usuarios.
El código es válido hasta [fecha].

Si tienes cualquier duda, estoy a tu disposición.

Un abrazo,
[Tu nombre]
```

### Mensaje para recordar renovación:

```
Asunto: Renovación de licencia - Del Consumo a la Conciencia

Hola [Nombre],

Te escribo porque la licencia de [Nombre Centro] para la app 
"Del Consumo a la Conciencia" expira el [fecha].

Actualmente tienen [X] usuarios activos utilizando la aplicación.

Para renovar por otro año:
- Plan [X usuarios]: [precio]€

¿Te gustaría renovar? Puedo enviarte los datos de pago.

Saludos,
[Tu nombre]
```

---

## 🔐 Seguridad

**Tu contraseña de administrador actual es:** `DCC_ADMIN_2025`

⚠️ **IMPORTANTE**: Cuando la app esté en producción, cambia esta contraseña en el archivo `server.py` (busca `ADMIN_SECRET`).

---

## 📊 Dashboard (Futuro)

En una fase posterior, podemos crear un panel visual donde puedas:
- Ver todas las entidades en una tabla
- Crear códigos sin usar la terminal
- Ver estadísticas de uso
- Gestionar renovaciones

Por ahora, los comandos de terminal funcionan perfectamente para empezar.
