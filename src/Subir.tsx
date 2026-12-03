import { useEffect, useRef, useState } from 'react';
import { limites, ninos } from './config';
import { configurado, subirFoto } from './firebase';
import { reducir } from './imagen';
import { Icono } from './Iconos';
import { Confeti, Tacos, colores, rueda, textoSobre } from './Bloques';

type Item = { archivo: File; url: string; estado: 'espera' | 'subiendo' | 'lista' | 'error' };

const textoEstado: Record<Item['estado'], string> = {
  espera: 'En espera', subiendo: 'Subiendo', lista: 'Lista', error: 'Falló',
};

export default function Subir() {
  const [items, setItems] = useState<Item[]>([]);
  const [marcados, setMarcados] = useState<string[]>([]);
  const [autor, setAutor] = useState(() => localStorage.getItem('autor') ?? '');
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [festejo, setFestejo] = useState(0);
  const urls = useRef<string[]>([]);

  // Las vistas previas usan URLs locales; se liberan al cambiar de selección o salir.
  const liberar = () => { urls.current.forEach((u) => URL.revokeObjectURL(u)); urls.current = []; };
  useEffect(() => liberar, []);

  function elegir(lista: FileList | null) {
    if (!lista) return;
    const nuevas = Array.from(lista).filter((a) => a.type.startsWith('image/')).slice(0, limites.fotosPorEnvio);
    liberar();
    const conVista = nuevas.map((archivo) => ({ archivo, url: URL.createObjectURL(archivo), estado: 'espera' as const }));
    urls.current = conVista.map((x) => x.url);
    setItems(conVista);
    setMensaje(lista.length > nuevas.length ? `Se tomaron ${nuevas.length} fotos (máximo ${limites.fotosPorEnvio} por envío, solo imágenes).` : '');
  }

  function quitar(i: number) {
    URL.revokeObjectURL(items[i].url);
    urls.current = urls.current.filter((u) => u !== items[i].url);
    setItems((xs) => xs.filter((_, j) => j !== i));
  }

  const marcar = (i: number, estado: Item['estado']) =>
    setItems((xs) => xs.map((x, j) => (j === i ? { ...x, estado } : x)));

  async function enviar() {
    if (!items.length || ocupado) return;
    setOcupado(true);
    setMensaje('');
    try { localStorage.setItem('autor', autor); } catch { /* modo privado */ }
    let bien = 0;
    for (let i = 0; i < items.length; i++) {
      if (items[i].estado === 'lista') { bien++; continue; }
      marcar(i, 'subiendo');
      try {
        const [completa, mini] = await Promise.all([
          reducir(items[i].archivo, limites.ladoMaximo, 0.85),
          reducir(items[i].archivo, limites.ladoMiniatura, 0.7),
        ]);
        await subirFoto(completa, mini, marcados, autor.trim());
        marcar(i, 'lista');
        bien++;
      } catch {
        marcar(i, 'error');
      }
    }
    setOcupado(false);
    if (bien === items.length) setFestejo((n) => n + 1);
    setMensaje(bien === items.length
      ? '¡Listo! Tus fotos ya están en la galería.'
      : `Se subieron ${bien} de ${items.length}. Toca "Subir al álbum" para reintentar las que fallaron.`);
  }

  const alternar = (id: string) =>
    setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  const listas = items.filter((x) => x.estado === 'lista').length;
  const todoListo = items.length > 0 && listas === items.length;
  const pendientes = items.length - listas;

  return (
    <>
      {festejo > 0 && <Confeti key={festejo} />}
      <Tacos color={colores.verde} />
      <header className="cab" style={{ background: colores.verde }}>
        <h1 className="chico">Sube tus fotos</h1>
        <p>Sin instalar nada y sin crear cuenta.</p>
      </header>
      <main>
        <label className={`soltar${items.length ? ' con-fotos' : ''}`}>
          <span className="soltar-ic"><Icono n="subir" t={30} /></span>
          <strong>{items.length ? 'Elegir otras fotos' : 'Elegir fotos'}</strong>
          <span>Desde tu galería o tomando una foto ahora. Hasta {limites.fotosPorEnvio} por envío.</span>
          <input type="file" multiple accept="image/*" onChange={(e) => { elegir(e.target.files); e.target.value = ''; }} disabled={ocupado} />
        </label>

        {items.length > 0 && (
          <section aria-label="Fotos elegidas">
            <div className="barra">
              <span className="cuenta">{items.length} {items.length === 1 ? 'foto elegida' : 'fotos elegidas'}</span>
              {(ocupado || listas > 0) && <span className="nota">{listas} de {items.length} subidas</span>}
            </div>
            <div className="avance" role="progressbar" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={listas}
              aria-label="Avance de la subida">
              {items.map((x, i) => <span key={x.url} className={x.estado} style={{ ['--c' as string]: rueda[i % rueda.length] }} />)}
            </div>
            <ul className="previas">
              {items.map((x, i) => (
                <li key={x.url} className={x.estado}>
                  <img src={x.url} alt="" />
                  <span className="sello" aria-label={textoEstado[x.estado]}>
                    {x.estado === 'lista' ? <Icono n="listo" t={18} /> : x.estado === 'error' ? '!' : x.estado === 'subiendo' ? <span className="giro" /> : null}
                  </span>
                  {!ocupado && x.estado !== 'lista' && (
                    <button type="button" className="quitar" onClick={() => quitar(i)} aria-label={`Quitar ${x.archivo.name}`}>
                      <Icono n="cerrar" t={14} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="campo">
          <label htmlFor="autor">Tu nombre <span className="opcional">(opcional)</span></label>
          <input id="autor" type="text" maxLength={40} value={autor} onChange={(e) => setAutor(e.target.value)} placeholder="Ej. Papá de Sofi" />
        </div>
        <fieldset>
          <legend>¿Qué hay en las fotos? <span className="opcional">(opcional)</span></legend>
          <div className="chips">
            {ninos.map((n, i) => (
              <button key={n.id} type="button" className={`chip${marcados.includes(n.id) ? ' on' : ''}`}
                style={{ ['--c' as string]: rueda[i % rueda.length], ['--ct' as string]: textoSobre(rueda[i % rueda.length]) }}
                aria-pressed={marcados.includes(n.id)} onClick={() => alternar(n.id)}>
                {marcados.includes(n.id) && <Icono n="listo" t={16} />}{n.nombre}
              </button>
            ))}
          </div>
        </fieldset>

        {todoListo ? (
          <div className="dos">
            <a className="btn azul" href="#fotos"><Icono n="foto" t={20} />Ver galería</a>
            <label className="btn claro">
              <Icono n="subir" t={20} />Subir más
              <input type="file" multiple accept="image/*" className="oculto" onChange={(e) => { elegir(e.target.files); e.target.value = ''; }} />
            </label>
          </div>
        ) : (
          <button type="button" className="btn rojo grande" onClick={enviar} disabled={!items.length || ocupado || !configurado}>
            <Icono n="subir" t={20} />
            {ocupado ? 'Subiendo…' : pendientes && listas ? `Reintentar ${pendientes}` : items.length ? `Subir ${items.length} al álbum` : 'Subir al álbum'}
          </button>
        )}
        {!configurado && items.length > 0 && <p className="nota">La subida se activa cuando conectes Firebase.</p>}
        {mensaje && <p className={todoListo ? 'exito' : 'nota'} role="status">{mensaje}</p>}
        <p className="nota">Tus fotos aparecen en la galería para todos los invitados. Los anfitriones pueden quitar cualquier foto.</p>
      </main>
    </>
  );
}
