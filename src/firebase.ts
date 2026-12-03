import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import {
  addDoc, collection, getDocs, getFirestore, limit, orderBy, query, serverTimestamp,
} from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import { evento, firebaseConfig } from './config';

export const configurado = !firebaseConfig.apiKey.startsWith('TU_');

const app = configurado ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;
const storage = app ? getStorage(app) : null;

export type Foto = {
  id: string;
  mini: string;
  completa: string;
  ninos: string[];
  autor: string;
};

let sesion: Promise<unknown> | null = null;
// Sesión anónima: los invitados no crean cuenta, pero las reglas exigen estar autenticado.
function entrar() {
  if (!auth) throw new Error('Firebase no está configurado');
  if (!sesion) sesion = signInAnonymously(auth);
  return sesion;
}

const fotosCol = () => collection(db!, 'eventos', evento.id, 'fotos');

export async function listarFotos(): Promise<Foto[]> {
  await entrar();
  const snap = await getDocs(query(fotosCol(), orderBy('creada', 'desc'), limit(500)));
  return snap.docs.map((d) => {
    const x = d.data();
    return { id: d.id, mini: x.mini, completa: x.completa, ninos: x.ninos ?? [], autor: x.autor ?? '' };
  });
}

export async function subirFoto(completa: Blob, mini: Blob, ninos: string[], autor: string) {
  await entrar();
  const nombre = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const meta = { contentType: 'image/jpeg', cacheControl: 'public,max-age=31536000' };
  const rC = ref(storage!, `eventos/${evento.id}/fotos/${nombre}`);
  const rM = ref(storage!, `eventos/${evento.id}/minis/${nombre}`);
  await Promise.all([uploadBytes(rC, completa, meta), uploadBytes(rM, mini, meta)]);
  const [urlC, urlM] = await Promise.all([getDownloadURL(rC), getDownloadURL(rM)]);
  await addDoc(fotosCol(), {
    completa: urlC, mini: urlM, ninos, autor: autor.slice(0, 40), creada: serverTimestamp(),
  });
}
