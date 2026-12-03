import { desarrollador } from './config';
import { Icono } from './Iconos';
import { Tacos, colores, rueda, textoSobre } from './Bloques';

const d = desarrollador;
const saludo = 'Hola, vi la invitación de cumpleaños con álbum de fotos y quiero una para mi fiesta.';

// Formas de contacto que sí están llenas en config.ts.
export const contactos = [
  d.whatsapp && { icono: 'chat', texto: 'Escríbeme por WhatsApp', clase: 'verde', url: `https://wa.me/${d.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(saludo)}` },
  d.correo && { icono: 'correo', texto: 'Mándame un correo', clase: 'azul', url: `mailto:${d.correo}?subject=${encodeURIComponent('Invitación para mi fiesta')}&body=${encodeURIComponent(saludo)}` },
  d.instagram && { icono: 'camara', texto: `@${d.instagram.replace(/^@/, '')} en Instagram`, clase: 'morado', url: `https://instagram.com/${d.instagram.replace(/^@/, '')}` },
  d.web && { icono: 'web', texto: 'Visita mi página', clase: 'claro', url: d.web },
].filter(Boolean) as { icono: string; texto: string; clase: string; url: string }[];

const incluye = [
  { icono: 'entrada', texto: 'Invitación con cuenta regresiva y entrada con QR para cada familia' },
  { icono: 'lugar', texto: 'Mapa del lugar con botón directo a Google Maps' },
  { icono: 'foto', texto: 'Álbum compartido: los invitados suben fotos sin instalar nada' },
  { icono: 'bajar', texto: 'Descarga de todas las fotos en un solo archivo' },
  { icono: 'estrella', texto: 'Diseño con el tema de tu fiesta y el nombre del festejado' },
];

export default function HazLaTuya() {
  return (
    <>
      <Tacos color={colores.naranja} />
      <header className="cab" style={{ background: colores.naranja }}>
        <h1 className="chico">¿Quieres una así?</h1>
        <p>Hago invitaciones como esta para cumpleaños y otras fiestas.</p>
      </header>
      <main>
        <section>
          <h2 className="sub">Qué incluye</h2>
          <ul className="incluye">
            {incluye.map((x, i) => (
              <li key={x.texto}>
                <span className="incluye-ic" style={{ background: rueda[i % rueda.length], color: textoSobre(rueda[i % rueda.length]) }}><Icono n={x.icono} t={20} /></span>
                {x.texto}
              </li>
            ))}
          </ul>
        </section>
        <section className="contacto">
          <h2 className="sub">Platiquemos</h2>
          {d.nombre && <p className="firma"><Icono n="persona" t={18} />{d.nombre}</p>}
          {contactos.map((c) => (
            <a key={c.url} className={`btn ${c.clase}`} href={c.url} target="_blank" rel="noreferrer">
              <Icono n={c.icono} t={20} />{c.texto}
            </a>
          ))}
        </section>
        <a className="volver" href="#invitacion"><Icono n="izq" t={18} />Volver a la invitación</a>
      </main>
    </>
  );
}
