// ─────────────────────────────────────────────────────────────
// TODO lo que hay que editar para tu fiesta está en este archivo.
// ─────────────────────────────────────────────────────────────

export const evento = {
  // Identificador del álbum en Firebase. Cámbialo por algo difícil de adivinar.
  id: 'cumple-bad373814583',
  nombre: '[NOMBRE]',
  edad: '[N]',
  frase: 'Ven a construir la fiesta con nosotros, bloque por bloque.',
  fecha: '[DÍA Y FECHA]',
  hora: '[HORA DE INICIO] a [HORA DE FIN]',
  // Fecha y hora de inicio en formato AAAA-MM-DDTHH:MM (hora local). Activa la cuenta regresiva.
  // Déjalo vacío ('') para ocultarla.
  inicio: '2026-12-20T16:00',
  lugar: '[NOMBRE DEL LUGAR]',
  direccion: '[DIRECCIÓN]',
  // Enlace de Google Maps del lugar (botón "Cómo llegar").
  mapa: 'https://maps.google.com',
};

// Niños que aparecen en el filtro de la galería y al subir fotos.
export const ninos: { id: string; nombre: string }[] = [
  { id: 'n1', nombre: 'Niño 1' },
  { id: 'n2', nombre: 'Niño 2' },
  { id: 'n3', nombre: 'Niño 3' },
  { id: 'n4', nombre: 'Niño 4' },
];

// Configuración web de tu proyecto de Firebase:
// Consola de Firebase > Configuración del proyecto > Tus apps > App web.
// Estos valores son públicos por diseño; la seguridad está en las reglas
// (firestore.rules y storage.rules).
export const firebaseConfig = {
  apiKey: "AIzaSyBqzpLgaYmY385aRCa_JWAAADNQ4WyPUB0",
  authDomain: "temporal-cumple.firebaseapp.com",
  projectId: "temporal-cumple",
  storageBucket: "temporal-cumple.firebasestorage.app",
  messagingSenderId: "84548841653",
  appId: "1:84548841653:web:2544f1b36785d5d9cecefc",
  measurementId: "G-ZL4D758JDK"
};

// Límites de subida (también se validan en storage.rules).
export const limites = { ladoMaximo: 1600, ladoMiniatura: 480, fotosPorEnvio: 30 };
