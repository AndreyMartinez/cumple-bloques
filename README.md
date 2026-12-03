# Cumple de bloques

Mini-sitio para un cumpleaños: invitación con QR de entrada, galería de fotos en orden
aleatorio con filtro por niño, descarga y subida de fotos sin cuenta.
Vite + React + Firebase (Storage, Firestore, Auth anónima), publicado en GitHub Pages.

## 1. Datos de la fiesta

Edita `src/config.ts`: nombre, fecha, lugar, enlace del mapa, lista de niños y un
`evento.id` difícil de adivinar.

## 2. Firebase (una sola vez)

1. En la consola de Firebase, en tu proyecto (plan Blaze, necesario para Storage):
   - **Authentication > Método de acceso**: activa **Anónimo**.
   - **Firestore Database**: créala en modo producción.
   - **Storage**: actívalo.
   - **Configuración del proyecto > Tus apps**: crea una app web y copia su configuración
     en `firebaseConfig` dentro de `src/config.ts`.
   - **Authentication > Configuración > Dominios autorizados**: agrega `andreymartinez.github.io`.
2. Publica las reglas:
   ```bash
   npm i -g firebase-tools
   firebase login
   firebase use TU_PROYECTO
   firebase deploy --only firestore:rules,storage
   ```
3. Para que funcionen "Descargar" y el ZIP, aplica CORS al bucket (cambia el usuario en `cors.json`):
   ```bash
   gcloud storage buckets update gs://TU_PROYECTO.firebasestorage.app --cors-file=cors.json
   ```
4. En Google Cloud > Facturación, crea una **alerta de presupuesto** (por ejemplo 1 USD).

## 3. Probar en local

```bash
npm install
npm run dev
```

## 4. Publicar en GitHub Pages

1. Mueve el flujo de despliegue a su lugar (solo la primera vez):
   ```bash
   mkdir -p .github/workflows && mv deploy.yml .github/workflows/deploy.yml
   ```
   Luego crea un repositorio (por ejemplo `cumple-bloques`) y sube esta carpeta a la rama `main`.
2. En el repositorio: **Settings > Pages > Source: GitHub Actions**.
3. Cada push a `main` publica el sitio en `https://andreymartinez.github.io/cumple-bloques/`.

## 5. Enlaces para los papás

- General: `https://andreymartinez.github.io/cumple-bloques/`
- Por familia (aparece en la entrada): `.../cumple-bloques/?f=Familia%20Pérez&n=4`

El QR de la entrada es el propio enlace de la familia. Es una entrada de cortesía, no un
control de acceso: cualquiera con el enlace puede abrirla.

## Qué saber

- **Privacidad**: quien tenga el enlace ve y sube fotos. No lo publiques en redes abiertas.
  Si el repositorio es público, el `evento.id` también lo es; las reglas limitan el daño
  (solo JPEG pequeños, sin borrar ni editar), pero no impiden que un extraño suba fotos.
- **Borrar fotos**: desde la consola de Firebase (Firestore `eventos/{id}/fotos` y Storage).
- **Costo**: cada foto se reduce en el celular a ~1600 px (unos 300 a 600 KB) más una
  miniatura. 300 fotos son cerca de 150 MB, muy por debajo del uso sin costo.
- **Filtro por niño**: es manual, lo marca quien sube la foto. No hay reconocimiento facial.
- **Videos**: no se aceptan, para no llenar el almacenamiento.
