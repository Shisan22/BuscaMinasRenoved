# BUSCAMINAS RENOVED

![Minesweeper](https://images.unsplash.com/photo-1614214958189-d46afbc7e305?q=80&w=1200&auto=format&fit=crop)

Buscaminas Renoved es una reimaginación brutalista, retro-futurista y multijugador del clásico juego "Buscaminas". Con una estética inspirada en terminales de alto contraste e interfaces de ciencia ficción, este juego propone una experiencia desafiante mediante tres modos de juego.

## Arquitectura

La aplicación está construida usando:
- **React 18** y **Vite** para un desarrollo rápido y un bundle optimizado.
- **Tailwind CSS** para los estilos. Se usa un `@theme` personalizado y variables nativas para lograr el look brutalista con tonos `cyan`, `orange` y grises profundos.
- **Firebase Firestore** y **Firebase Authentication**: Se utiliza Firestore como fuente de verdad para sincronizar el estado del tablero en el modo multijugador. La autenticación se hace con Google.
- Animaciones con **Framer Motion** (`motion/react`) y partículas con **Canvas Confetti**.
- Tipografía fuerte ("Helvetica Neue") y paleta de colores de alto contraste que prioriza legibilidad y "mood".

## Instalación y Desarrollo

1. Clona el repositorio e instala dependencias:
   ```bash
   npm install
   ```

2. Configura Firebase:
   Necesitas un archivo `firebase-applet-config.json` o un `.env` con las variables de Firebase. El proyecto usa `firebase/app` y en modo desarrollo invoca `testConnection()` para validar el acceso. Las reglas de Firestore deben permitir listados/lecturas/actualizaciones en la colección `multiplayer_games`.

3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

4. Compilar para producción (SPA estática):
   ```bash
   npm run build
   ```

## Modos de Juego

1. **Modo 01: Clásico**
   La experiencia pura con 6 niveles de dificultad. Ganas si logras evitar pisar anomalías (minas) y marcas los sectores correctos.

2. **Modo 02: Versus (Multijugador)**
   Sincrónico en tiempo real. Se emparejan 2 jugadores (Huésped e Invitado). Ambos ven el mismo terreno y compiten para cazar la mayor cantidad de minas. El que logre encontrar más anomalías ocultas sin equivocarse, gana. ¡Se otorgan turnos extra por cazar una anomalía!

3. **Modo 03: Pulso (Original)**
   Un modo experimental. Tienes 15 segundos entre "pulsos". Si no despejas suficiente área, un pulso cuántico muta el tablero cambiando la ubicación de las minas restantes. La presión táctica es constante.

## Easter Egg (Modo de Desarrollo)

Para acceder al *Easter Egg* o *Modo Matrix*:
- En el Modo Clásico, **debes sonreír al sistema**. Haz clic ininterrumpidamente en la carita feliz (el botón de estado encima del tablero) repetidas veces muy rápido (al menos 12 clics en menos de 10 segundos).
- Esto activará una anulación del sistema y transmutará el diseño a un estilo Matrix/Terminal CRT con colores verde neón. El terreno se volverá más oscuro y desafiante visualmente. Para volver a la normalidad, haz el mismo procedimiento (repetidos clics a la carita).

## Compilación para Android (CapacitorJS)

El proyecto está configurado para exportarse como aplicación nativa de Android usando CapacitorJS. 

### Prerrequisitos:
- Tener instalado **Android Studio**.
- Configuración correcta de Android SDK en las variables de entorno de tu sistema operativo.

### Pasos para compilar:
1. Asegúrate de tener cargadas o instaladas tus dependencias de node: `npm install`
2. Genera el build de la aplicación local al directorio `dist/`: 
   ```bash
   npm run build
   ```
3. Sincroniza los archivos web de Capacitor con el proyecto de Android:
   ```bash
   npx cap sync android
   ```
4. Abre el proyecto en Android Studio:
   ```bash
   npx cap open android
   ```
   (Alternativamente, puedes abrir directamente en Android Studio la carpeta `/android/` que se incluye en el proyecto)
5. En Android Studio, espera a que Gradle termine su sincronización. Luego de esto, podrás seleccionar el dispositivo y presionar "Run" o compilar un archivo `.apk`/`.aab` desde las opciones del IDE.

---
> *Code limits must be broken. Survive the logic field.*
