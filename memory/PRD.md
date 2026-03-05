# Del Consumo a la Conciencia - PRD (Estado Actual)

## Descripción
Aplicación terapéutica móvil para ayudar a personas con problemas de consumo a través de un proceso de autoconocimiento estructurado.

## Stack Tecnológico
- **Frontend**: React Native (Expo) con Expo Router
- **Backend**: FastAPI (Python)
- **Base de datos**: MongoDB

## ✅ FUNCIONALIDADES COMPLETADAS

### Autenticación
- Registro con perfiles: Usuario / Familia
- Modos de acceso: Individual (ve sesiones) / Entidad (no ve sesiones)
- Sistema de códigos de entidad para B2B
- Login y gestión de sesión

### Proceso Terapéutico (8 fases)
1. Mini-chequeo honesto (10 preguntas + interpretación)
2. Personas de Confianza
3. Factores de Riesgo y Protección
4. Decisiones Aparentemente Irrelevantes
5. Programación Semanal (con checkboxes)
6. Reconstrucción del Pensamiento
7. Libreta de Sentimientos
8. Consecuencias Negativas del Consumo

### Herramientas
- Registro de Deseos de Consumo (cravings con intensidad)
- Caja de Herramientas: Cuentos, Meditaciones, Relajación
- Mis Ilusiones (metas futuras)
- Frase motivacional diaria

### Sistema B2B
- Panel de Administración visual (Perfil → Panel de Administración)
- Contraseña admin: `DCC_ADMIN_2025`
- Crear/gestionar códigos de entidad
- Límite de usuarios por entidad

### Otras
- Buzón de sugerencias
- Sesiones con Calendly/WhatsApp (solo usuarios individuales)
- Recursos de ayuda, Privacidad, FAQ

## 🔧 PENDIENTE
- Ninguna funcionalidad crítica pendiente

## 📄 DOCUMENTOS CREADOS (3 Marzo 2026)
- `/app/GUION_VIDEO_DEMO.md` - Guión de 2-3 min para grabar vídeo demo
- `/app/TEXTOS_GOOGLE_PLAY.md` - Descripción, categoría y textos para la tienda
- `/app/POLITICA_PRIVACIDAD.md` - Política de privacidad lista para publicar

## 🔧 CONFIGURACIÓN GOOGLE PLAY (3 Marzo 2026)
- `app.json` actualizado con nombre "Del Consumo a la Conciencia"
- `eas.json` creado para builds de producción
- Package Android: com.delconsumoalaconciencia.app
- Usuario GitHub: DavidSanzFdez

## ✅ BUG FIX COMPLETADO (2 de Marzo 2026)
- **Audio en Meditaciones ARREGLADO DEFINITIVAMENTE**: 
  - Creado componente WebAudioPlayer que inserta elemento <audio> HTML5 nativo en el DOM
  - React Native Web no renderiza elementos HTML nativos, así que se usa document.createElement
  - Reproductor nativo del navegador con controles de play/pausa/volumen/progreso
  - URLs de audio de Orange Free Sounds (sin redirección, carga rápida)
  - Audios de 5-10 minutos de duración

## ARCHIVOS CLAVE

### Frontend
```
/app/frontend/
├── app/
│   ├── (auth)/
│   │   ├── login.tsx
│   │   └── register.tsx
│   └── (main)/
│       ├── _layout.tsx          # Tabs navigation
│       ├── index.tsx            # Home con frase diaria
│       ├── admin.tsx            # Panel administración
│       ├── cravings.tsx         # Registro de deseos
│       ├── self-check.tsx       # Cuestionario inicial
│       ├── toolbox.tsx          # Herramientas (cuentos, meditaciones, relajación)
│       ├── suggestions.tsx      # Buzón sugerencias
│       ├── sessions.tsx         # Reservar sesiones
│       ├── feelings.tsx         # Libreta sentimientos
│       ├── programming.tsx      # Programación semanal
│       ├── goals.tsx            # Mis ilusiones
│       ├── decisions.tsx        # Decisiones irrelevantes
│       ├── consequences.tsx     # Consecuencias
│       ├── thought-reconstruction.tsx
│       ├── tools.tsx            # Factores riesgo/protección
│       ├── trusted-people.tsx   # Personas confianza
│       ├── stories.tsx
│       ├── progress.tsx
│       ├── profile.tsx
│       ├── help.tsx
│       ├── privacy.tsx
│       └── resources.tsx
└── src/
    ├── constants/
    │   └── texts.ts             # TODO EL CONTENIDO TEXTUAL
    ├── store/
    │   ├── authStore.ts
    │   └── dataStore.ts
    └── components/
        └── [componentes UI]
```

### Backend
```
/app/backend/
└── server.py                    # Todos los endpoints API
```

### Documentación
```
/app/
├── KIT_MARKETING_COMPLETO.md    # 12 posts LinkedIn, emails, guión demo
├── GUIA_CODIGOS_ENTIDADES.md    # Cómo crear códigos
├── PLAN_DIFUSION_ENTIDADES.md   # Estrategia marketing
└── memory/PRD.md                # Este archivo
```

## CREDENCIALES DE PRUEBA
- Usuario individual: test_individual@test.com / test123
- Usuario entidad: test_entity@test.com / test123  
- Admin key: DCC_ADMIN_2025

## URLs DE AUDIO (Meditaciones) - ACTUALIZADO 2 Marzo 2026
Las meditaciones ahora usan música instrumental relajante de Archive.org:
1. Respiración consciente - Música suave instrumental (30 min)
2. Escaneo corporal - Arpa relajante de Pablo Arellano
3. Lugar seguro - Arpa celta ambient e instrumental  
4. Gratitud consciente - Piano y flauta con agua y pájaros
5. Ancla al presente - Arpa con lluvia y truenos
6. Soltar tensiones - Ondas delta para paz interior
7. Observar pensamientos - Música tibetana de meditación

Todos los audios son de: archive.org/details/ZenMeditationMusicSoothingMusicRelaxingMusicMeditationZenBinauralBeats3236

## NOTA IMPORTANTE PARA SIGUIENTE SESIÓN
El reproductor de audio de meditaciones usa HTML5 Audio nativo (no expo-av). Si hay problemas de audio, verificar:
1. Que las URLs de Mixkit siguen funcionando
2. Que el navegador permite autoplay de audio
3. Que el dispositivo no está en modo silencio

## PRECIOS ENTIDADES
- Hasta 25 usuarios: 300€/año
- Hasta 50 usuarios: 500€/año
- Hasta 100 usuarios: 800€/año
