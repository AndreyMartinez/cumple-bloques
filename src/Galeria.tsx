import { useEffect, useMemo, useRef, useState } from 'react';
import { zipSync } from 'fflate';
import { ninos } from './config';
import { configurado, listarFotos, type Foto } from './firebase';
import { guardar } from './imagen';
import { Icono } from './Iconos';
import { Tacos, colores, rueda, textoSobre } from './Bloques';
import { fotosDemo } from './demo';

function mezclar<T>(lista: T[]): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function bajar(url: string) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('descarga');
  return r.blob();
}

const nombreDe = (id: string) => ninos.find((n) => n.id === id)?.nombre ?? '';
const extension = (b: Blob) => (b.type.includes('svg') ? 'svg' : 'jpg');

export default function Galeria() {
  const [fotos, setFotos] = useState<Foto[] | null>(null);
  const [error, setError] = useState('');
  const [nino, setNino] = useState('todos');
  const [abierta, setAbierta] = useState<number | null>(null);
  const [zip, setZip] = useState('');
  const toque = useRef<number | null>(null);

  useEffect(() => {
    // Sin Firebase se muestran ilustraciones de ejemplo para poder ver el diseño.
    if (!configurado) { setFotos(mezclar(fotosDemo())); return; }
    // Orden aleatorio en cada visita.
    listarFotos().then((f) => setFotos(mezclar(f))).catch(() => setError('No pudimos cargar las fotos. Revisa tu conexión e intenta de nuevo.'));
  }, []);

  const visibles = useMemo(
    () => (fotos ?? []).filter((f) => nino === 'todos' || f.ninos.includes(nino)),
    [fotos, nino],
  );
  const actual = abierta !== null ? visibles[abierta] : null;

  const mover = (paso: number) =>
    setAbierta((i) => (i === null || !visibles.length ? i : (i + paso + visibles.length) % visibles.length));

  // Teclado en el visor y sin scroll del fondo mientras está abierto.
  useEffect(() => {
    if (abierta === null) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAbierta(null);
      if (e.key === 'ArrowRight') mover(1);
      if (e.key === 'ArrowLeft') mover(-1);
    };
    document.addEventListener('keydown', tecla);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', tecla); document.body.style.overflow = ''; };
  }, [abierta, visibles.length]); // eslint-disable-line react-hooks/exhaustive-deps

  async function descargarUna(f: Foto) {
    try { const b = await bajar(f.completa); guardar(b, `foto-${f.id}.${extension(b)}`); }
    catch { window.open(f.completa, '_blank'); } // sin CORS configurado: se abre para guardarla a mano
  }

  async function descargarTodas() {
    if (!visibles.length || zip) return;
    try {
      const archivos: Record<string, Uint8Array> = {};
      for (let i = 0; i < visibles.length; i++) {
        setZip(`Preparando ${i + 1} de ${visibles.length}…`);
        const b = await bajar(visibles[i].completa);
        archivos[`foto-${String(i + 1).padStart(3, '0')}.${extension(b)}`] = new Uint8Array(await b.arrayBuffer());
      }
      guardar(new Blob([zipSync(archivos, { level: 0 })], { type: 'application/zip' }), 'fotos-del-cumple.zip');
      setZip('');
    } catch {
      setZip('');
      setError('No se pudo armar el ZIP. Falta aplicar cors.json al bucket (ver README).');
    }
  }

  const opciones = [{ id: 'todos', nombre: 'Todos' }, ...ninos];

  return (
    <>
      <Tacos color={colores.azul} />
      <header className="cab" style={{ background: colores.azul }}>
        <h1 className="chico">Fotos de la fiesta</h1>
        <p>Cada vez que entras salen en otro orden.</p>
      </header>
      <main>
        {!configurado && <p className="nota demo">Estas son ilustraciones de ejemplo. Las fotos reales aparecen al conectar Firebase.</p>}
        <section>
          <h2 className="sub">¿Qué quieres ver?</h2>
          <div className="ninos">
            {opciones.map((n, i) => {
              const fondo = n.id === 'todos' ? '#fff' : rueda[(i - 1) % rueda.length];
              return (
              <button key={n.id} type="button" className={`nino${nino === n.id ? ' on' : ''}`}
                aria-pressed={nino === n.id} onClick={() => setNino(n.id)}>
                <span className="av" style={{ background: fondo, color: textoSobre(fondo) }}>
                  {n.id === 'todos' ? <Icono n="foto" t={20} /> : n.nombre.trim().charAt(0).toUpperCase()}
                </span>
                {n.nombre}
              </button>
              );
            })}
          </div>
        </section>
        <div className="barra">
          <span className="cuenta">{fotos === null ? ' ' : `${visibles.length} ${visibles.length === 1 ? 'foto' : 'fotos'}`}</span>
          <button type="button" className="btn claro chica" onClick={() => setFotos((f) => (f ? mezclar(f) : f))} disabled={!visibles.length}>
            <Icono n="mezclar" t={18} />Mezclar
          </button>
          <button type="button" className="btn rojo chica" onClick={descargarTodas} disabled={!visibles.length || !!zip}>
            <Icono n="bajar" t={18} />{zip ? 'Preparando…' : 'Todas'}
          </button>
        </div>
        {zip && <p className="nota" role="status">{zip}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        {fotos !== null && !visibles.length && !error && (
          <div className="vacio">
            <div className="vacio-pila" aria-hidden="true"><span /><span /><span /></div>
            <strong>{nino === 'todos' ? 'Todavía no hay fotos' : `Aún no hay fotos en «${nombreDe(nino)}»`}</strong>
            <a className="btn verde chica" href="#subir"><Icono n="subir" t={18} />Sube la primera</a>
          </div>
        )}
        <div className="mosaico" aria-busy={fotos === null}>
          {fotos === null && !error && Array.from({ length: 9 }, (_, i) => (
            <span key={i} className={`tile esqueleto${i % 7 === 0 ? ' ancho' : ''}${i % 7 === 3 ? ' alto' : ''}`} />
          ))}
          {visibles.map((f, i) => (
            <button key={f.id} type="button" className={`tile${i % 7 === 0 ? ' ancho' : ''}${i % 7 === 3 ? ' alto' : ''}`}
              style={{ background: rueda[i % rueda.length] }} onClick={() => setAbierta(i)} aria-label={`Ver foto ${i + 1} en grande`}>
              <img src={f.mini} alt="" loading="lazy" onLoad={(e) => e.currentTarget.classList.add('ok')} />
            </button>
          ))}
        </div>
      </main>
      {actual && abierta !== null && (
        <div className="visor" role="dialog" aria-modal="true" aria-label={`Foto ${abierta + 1} de ${visibles.length}`}
          onClick={() => setAbierta(null)}
          onTouchStart={(e) => { toque.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (toque.current === null) return;
            const dx = e.changedTouches[0].clientX - toque.current;
            toque.current = null;
            if (Math.abs(dx) > 50) mover(dx < 0 ? 1 : -1);
          }}>
          <div className="visor-arriba" onClick={(e) => e.stopPropagation()}>
            <span className="visor-cuenta">{abierta + 1} / {visibles.length}</span>
            <button type="button" className="redondo" onClick={() => setAbierta(null)} aria-label="Cerrar"><Icono n="cerrar" t={22} /></button>
          </div>
          <div className="visor-foto">
            {visibles.length > 1 && (
              <button type="button" className="redondo flecha izq" onClick={(e) => { e.stopPropagation(); mover(-1); }} aria-label="Foto anterior">
                <Icono n="izq" t={24} />
              </button>
            )}
            <img key={actual.id} src={actual.completa} alt={actual.autor ? `Foto de ${actual.autor}` : 'Foto de la fiesta'} onClick={(e) => e.stopPropagation()} />
            {visibles.length > 1 && (
              <button type="button" className="redondo flecha der" onClick={(e) => { e.stopPropagation(); mover(1); }} aria-label="Foto siguiente">
                <Icono n="der" t={24} />
              </button>
            )}
          </div>
          <div className="visor-abajo" onClick={(e) => e.stopPropagation()}>
            {(actual.autor || actual.ninos.length > 0) && (
              <div className="pie">
                {actual.autor && <span><Icono n="persona" t={16} />{actual.autor}</span>}
                {actual.ninos.length > 0 && (
                  <span className="pie-ninos">{actual.ninos.map(nombreDe).filter(Boolean).map((n) => <em key={n}>{n}</em>)}</span>
                )}
              </div>
            )}
            <button type="button" className="btn amarillo chica" onClick={() => descargarUna(actual)}><Icono n="bajar" t={18} />Descargar</button>
          </div>
        </div>
      )}
    </>
  );
}
