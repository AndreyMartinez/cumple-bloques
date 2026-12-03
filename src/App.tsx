import { useEffect, useState } from 'react';
import { Icono } from './Iconos';
import Invitacion from './Invitacion';
import Galeria from './Galeria';
import Subir from './Subir';
import HazLaTuya, { contactos } from './HazLaTuya';
import { configurado } from './firebase';

type Vista = 'invitacion' | 'fotos' | 'subir' | 'haz-la-tuya';
const vistas: { id: Vista; texto: string; icono: string }[] = [
  { id: 'invitacion', texto: 'Invitación', icono: 'entrada' },
  { id: 'fotos', texto: 'Fotos', icono: 'foto' },
  { id: 'subir', texto: 'Subir', icono: 'subir' },
];
const leer = (): Vista => {
  const h = location.hash.replace('#', '');
  if (h === 'haz-la-tuya' && contactos.length) return h;
  return h === 'fotos' || h === 'subir' ? h : 'invitacion';
};

export default function App() {
  const [vista, setVista] = useState<Vista>(leer);
  useEffect(() => {
    const f = () => { setVista(leer()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);

  return (
    <div className="app">
      {!configurado && (
        <p className="aviso" role="status">
          Falta conectar Firebase: pega tu configuración en <code>src/config.ts</code>. La galería y las subidas no funcionan todavía.
        </p>
      )}
      {vista === 'invitacion' && <Invitacion />}
      {vista === 'fotos' && <Galeria />}
      {vista === 'subir' && <Subir />}
      {vista === 'haz-la-tuya' && <HazLaTuya />}
      <nav className="nav" aria-label="Secciones">
        {vistas.map((v) => (
          <a key={v.id} href={`#${v.id}`} className={`tab${vista === v.id ? ' on' : ''}`}
            aria-current={vista === v.id ? 'page' : undefined}>
            <Icono n={v.icono} />{v.texto}
          </a>
        ))}
      </nav>
    </div>
  );
}
