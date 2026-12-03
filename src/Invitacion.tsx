import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { evento } from './config';
import { Icono } from './Iconos';
import { contactos } from './HazLaTuya';
import { Confeti, NombreBloques, Tacos, Torre, colores } from './Bloques';

function useAhora(cada = 30_000) {
  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), cada);
    return () => clearInterval(t);
  }, [cada]);
  return ahora;
}

// Cuenta regresiva en bloques. Se oculta si `evento.inicio` está vacío o la fiesta ya pasó.
function CuentaRegresiva() {
  const ahora = useAhora(1000);
  const inicio = new Date(evento.inicio).getTime();
  if (!evento.inicio || Number.isNaN(inicio)) return null;
  const falta = inicio - ahora;
  if (falta < -8 * 3600_000) return null;
  if (falta <= 0) {
    return <p className="hoy" role="status">¡Es hoy! Te esperamos.</p>;
  }
  const partes = [
    { n: Math.floor(falta / 86_400_000), t: 'días', c: colores.azul },
    { n: Math.floor(falta / 3_600_000) % 24, t: 'horas', c: colores.verde },
    { n: Math.floor(falta / 60_000) % 60, t: 'min', c: colores.naranja },
    { n: Math.floor(falta / 1000) % 60, t: 'seg', c: colores.morado },
  ];
  return (
    <section className="cuenta-reg" aria-label="Cuenta regresiva">
      <h2 className="sub">Faltan</h2>
      <div className="cubos">
        {partes.map((p) => (
          <div key={p.t} className="cubo" style={{ background: p.c }}>
            <Tacos color={p.c} n={2} className="mini-tacos" />
            {/* La clave cambia con el número, así el bloque de segundos "salta" en cada tic. */}
            <strong key={p.t === 'seg' ? p.n : undefined} className={p.t === 'seg' ? 'tic' : undefined}>
              {String(p.n).padStart(2, '0')}
            </strong>
            <span>{p.t}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

// El enlace de cada familia lleva sus datos: ...?f=Familia%20Pérez&n=4
// El QR de la entrada es ese mismo enlace, así en la puerta se ve de quién es.
export default function Invitacion() {
  const p = new URLSearchParams(location.search);
  const familia = p.get('f')?.slice(0, 60) || '¡Tu lugar está apartado!';
  const personas = p.get('n')?.replace(/\D/g, '').slice(0, 2);
  const [qr, setQr] = useState('');
  // El confeti sale solo la primera vez que se abre la invitación en esta visita.
  const [festejo] = useState(() => {
    try {
      if (sessionStorage.getItem('confeti')) return false;
      sessionStorage.setItem('confeti', '1');
    } catch { /* modo privado */ }
    return true;
  });

  useEffect(() => {
    const enlace = location.href.split('#')[0];
    QRCode.toDataURL(enlace, { margin: 1, width: 360, color: { dark: '#1B1B1F', light: '#FFFFFF' } })
      .then(setQr).catch(() => setQr(''));
  }, []);

  const datos = [
    { icono: 'fecha', color: colores.azul, etiqueta: 'Fecha', valor: evento.fecha, extra: '' },
    { icono: 'hora', color: colores.verde, etiqueta: 'Hora', valor: evento.hora, extra: '' },
    { icono: 'lugar', color: colores.morado, etiqueta: 'Lugar', valor: evento.lugar, extra: evento.direccion },
  ];

  return (
    <>
      {festejo && <Confeti />}
      <Tacos color={colores.rojo} />
      <header className="cab heroe" style={{ background: colores.rojo }}>
        <span className="sobre">PARA ALGUIEN MUY ESPECIAL</span>
        <Torre edad={evento.edad} />
        <h1 className="titulo">
          <span className="solo-lector">¡{evento.nombre} cumple {evento.edad}!</span>
          <NombreBloques texto={evento.nombre} />
          <span className="cumple" aria-hidden="true">¡cumple {evento.edad} {evento.edad === '1' ? 'año' : 'años'}!</span>
        </h1>
        <p>{evento.frase}</p>
      </header>
      <main>
        <CuentaRegresiva />
        <div className="datos">
          {datos.map((d) => (
            <div key={d.etiqueta} className="dato" style={{ background: d.color }}>
              <Tacos color={d.color} n={6} className="mini-tacos" />
              <span className="dato-ic"><Icono n={d.icono} t={24} /></span>
              <div className="dato-txt">
                <span className="etq">{d.etiqueta}</span>
                <strong>{d.valor}</strong>
                {d.extra && <span className="extra">{d.extra}</span>}
              </div>
            </div>
          ))}
        </div>
        {evento.mapa && (
          <section className="mapa" aria-label="Ubicación en el mapa">
            <Tacos color={colores.blanco} n={6} className="mini-tacos" />
            <div className="mapa-marco">
              <iframe
                title={`Mapa: ${evento.lugar}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(evento.mapa)}&z=16&output=embed`}
                loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <a className="btn morado" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(evento.mapa)}`}
              target="_blank" rel="noreferrer">
              <Icono n="lugar" t={20} />Abrir en Google Maps
            </a>
          </section>
        )}
        <section className="pase" aria-labelledby="pase-t">
          <div className="pase-cab">
            <Icono n="entrada" t={22} />
            <h2 id="pase-t">Tu entrada</h2>
          </div>
          <div className="qr">{qr ? <img src={qr} alt="Código QR de tu entrada" width={180} height={180} /> : null}</div>
          <div className="pase-pie">
            <strong>{familia}</strong>
            <span>Te queremos aquí. Muestra este QR en la puerta.{personas ? ` Vale para ${personas} ${personas === '1' ? 'persona' : 'personas'}.` : ''}</span>
          </div>
        </section>
        <div className="dos">
          <a className="btn azul" href="#fotos"><Icono n="foto" t={20} />Ver fotos</a>
          <a className="btn verde" href="#subir"><Icono n="subir" t={20} />Subir fotos</a>
        </div>
        {contactos.length > 0 && (
          <a className="hecho-por" href="#haz-la-tuya">
            <span className="hecho-ic"><Icono n="estrella" t={18} /></span>
            <span><strong>¿Quieres una invitación así?</strong> Haz la tuya para tu fiesta</span>
            <Icono n="der" t={18} />
          </a>
        )}
      </main>
    </>
  );
}
