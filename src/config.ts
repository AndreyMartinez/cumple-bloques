// ─────────────────────────────────────────────────────────────
// TODO lo que hay que editar para tu fiesta está en este archivo.
// ─────────────────────────────────────────────────────────────

export const evento = {
  // Identificador del álbum en Firebase. Cámbialo por algo difícil de adivinar.
  id: 'cumple-bad373814583',
  nombre: 'Iker',
  edad: '7',
  frase: 'Ven a construir la fiesta con nosotros, bloque por bloque.',
  fecha: 'Sábado 5 de diciembre',
  hora: '4:30 p.m.',
  // Fecha y hora de inicio: AAAA-MM-DDTHH:MM más la zona horaria (-06:00 es Ciudad de México).
  // Activa la cuenta regresiva y cuenta bien aunque el invitado abra la página desde otra zona.
  // Déjalo vacío ('') para ocultarla.
  inicio: '2026-12-05T16:30:00-06:00',
  lugar: 'Lumy Magic, Suc. La Viga',
  direccion: 'Calz. de la Viga 1390, Col. El Sifón, Iztapalapa, 09400, CDMX',
  // Lo que se busca en Google Maps para el mapa de la invitación.
  // Puede ser la dirección o el nombre del lugar con su dirección.
  mapa: 'Calz. de la Viga 1390, El Sifón, Iztapalapa, 09400 Ciudad de México, CDMX',
  // Enlace de "Compartir" de Google Maps para el botón. Si lo dejas vacío, el botón busca `mapa`.
  enlaceMapa: 'https://maps.app.goo.gl/KdQP1ZDbG3EMaVJq9',
};

// Etiquetas para marcar y filtrar fotos (al subir y en la galería).
// Son genéricas porque no sabemos qué invitados van a ir; puedes agregar nombres después.
// Si cambias un id, las fotos ya marcadas con el anterior dejan de aparecer en ese filtro.
export const ninos: { id: string; nombre: string }[] = [
  { id: 'iker', nombre: 'Iker' },
  { id: 'amigos', nombre: 'Amigos' },
  { id: 'familia', nombre: 'Familia' },
  { id: 'pastel', nombre: 'Pastel' },
  { id: 'juegos', nombre: 'Juegos' },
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

// Tus datos para quien quiera una invitación así. Aparecen en la sección "Haz la tuya".
// Deja vacío ('') lo que no quieras mostrar; si todo queda vacío, la sección se oculta.
export const desarrollador = {
  nombre: '',
  // Solo dígitos, con código de país. México: 52 + 10 dígitos, ej. '525512345678'.
  whatsapp: '525610416895',
  correo: 'raan.v98@gmail.com',
  // Usuario sin @.
  instagram: '',
  web: '',
};
