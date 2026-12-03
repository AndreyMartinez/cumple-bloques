import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';

// Paleta de bloques. Los mismos valores viven como variables en estilos.css.
export const colores = {
  rojo: '#C81E32', azul: '#1E5AA8', verde: '#1F7A3A', amarillo: '#FFD23F',
  naranja: '#F2762E', celeste: '#6FB7FF', morado: '#7B4FC9', lima: '#8BC34A', blanco: '#FFFFFF',
};
const TINTA = '#1B1B1F';

// Colores que rotan para avatares, mosaicos y confeti.
export const rueda = [colores.rojo, colores.azul, colores.amarillo, colores.verde, colores.naranja, colores.morado, colores.celeste];

// Texto legible sobre cada color de bloque.
const claros = [colores.amarillo, colores.celeste, colores.lima, colores.blanco];
export const textoSobre = (fondo: string) => (claros.includes(fondo) ? TINTA : '#fff');

const v = (nombre: string, valor: string) => ({ [nombre]: valor }) as CSSProperties;

// Fila de "tacos" (los botones de arriba de un bloque) que se apoya sobre una cabecera o tarjeta.
export function Tacos({ color, n = 7, className = '' }: { color: string; n?: number; className?: string }) {
  return (
    <div className={`tacos ${className}`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <span key={i} style={{ background: color }} />)}
    </div>
  );
}

type PropsLadrillo = { x: number; y: number; tacos: number; alto?: number; color: string; retraso: number; children?: ReactNode };

function Ladrillo({ x, y, tacos, alto = 26, color, retraso, children }: PropsLadrillo) {
  const ancho = tacos * 30;
  return (
    <g className="cae" style={v('--d', `${retraso}s`)}>
      {Array.from({ length: tacos }, (_, i) => (
        <g key={i}>
          <rect x={x + 6 + i * 30} y={y - 7} width={18} height={10} rx={2.5} fill={color} stroke={TINTA} strokeWidth={2.5} />
          <rect x={x + 9 + i * 30} y={y - 4.5} width={5} height={3} rx={1.5} fill="#fff" opacity={0.55} />
        </g>
      ))}
      <rect x={x} y={y} width={ancho} height={alto} rx={3.5} fill={color} stroke={TINTA} strokeWidth={2.5} />
      <rect x={x + 4} y={y + 3.5} width={ancho - 8} height={3} rx={1.5} fill="#fff" opacity={0.4} />
      <rect x={x + 3} y={y + alto - 7} width={ancho - 6} height={4} rx={2} fill="#000" opacity={0.14} />
      {children}
    </g>
  );
}

// Torre de bloques que cae al abrir la invitación; el bloque de arriba lleva la edad.
export function Torre({ edad }: { edad: string }) {
  return (
    <svg className="torre" viewBox="0 40 280 160" role="img" aria-label={`Torre de bloques con el número ${edad}`}>
      <Ladrillo x={0} y={184} tacos={9} alto={14} color={colores.verde} retraso={0} />
      <Ladrillo x={20} y={158} tacos={4} color={colores.azul} retraso={0.12} />
      <Ladrillo x={140} y={158} tacos={4} color={colores.lima} retraso={0.24} />
      <Ladrillo x={50} y={132} tacos={3} color={colores.blanco} retraso={0.36} />
      <Ladrillo x={140} y={132} tacos={3} color={colores.celeste} retraso={0.48} />
      <Ladrillo x={80} y={72} tacos={4} alto={60} color={colores.amarillo} retraso={0.66}>
        <text x={140} y={117} textAnchor="middle" className="torre-edad">{edad}</text>
      </Ladrillo>
      <g className="flota" style={v('--d', '1.1s')}>
        <rect x={14} y={70} width={30} height={16} rx={3} fill={colores.naranja} stroke={TINTA} strokeWidth={2.5} transform="rotate(-18 29 78)" />
        <rect x={232} y={92} width={30} height={16} rx={3} fill={colores.morado} stroke={TINTA} strokeWidth={2.5} transform="rotate(14 247 100)" />
        <rect x={244} y={52} width={18} height={12} rx={3} fill={colores.blanco} stroke={TINTA} strokeWidth={2.5} transform="rotate(-10 253 58)" />
      </g>
    </svg>
  );
}

// Nombre armado con un bloque por letra; caen uno tras otro después de la torre.
// Es decorativo: el texto real del título lo lee el lector de pantalla aparte.
const coloresLetras = [colores.amarillo, colores.azul, colores.verde, colores.naranja, colores.morado, colores.celeste, colores.lima];
const giros = [-4, 3, -2, 4, -3, 2];

export function NombreBloques({ texto, desde = 0.9 }: { texto: string; desde?: number }) {
  let k = 0;
  return (
    <span className="nombre-bloques" aria-hidden="true">
      {[...texto.toUpperCase()].map((letra, i) => {
        if (letra.trim() === '') return <span key={i} className="hueco" />;
        const color = coloresLetras[k % coloresLetras.length];
        const giro = giros[k % giros.length];
        k++;
        return (
          <span key={i} className="cae" style={v('--d', `${desde + i * 0.12}s`)}>
            <span className="letra" style={{ background: color, color: textoSobre(color), transform: `rotate(${giro}deg)` }}>
              {letra}
            </span>
          </span>
        );
      })}
    </span>
  );
}

// Lluvia de bloquecitos. Se desmonta sola; para repetirla, cambia su `key`.
export function Confeti({ cantidad = 34 }: { cantidad?: number }) {
  const [vivo, setVivo] = useState(true);
  const piezas = useMemo(
    () => Array.from({ length: cantidad }, (_, i) => ({
      izq: Math.random() * 100,
      retraso: Math.random() * 0.7,
      duracion: 1.9 + Math.random() * 1.3,
      color: rueda[i % rueda.length],
      giro: Math.round(Math.random() * 720 - 360),
      ancho: Math.random() < 0.5 ? 14 : 24,
    })),
    [cantidad],
  );
  useEffect(() => {
    const t = setTimeout(() => setVivo(false), 3600);
    return () => clearTimeout(t);
  }, []);
  if (!vivo) return null;
  return (
    <div className="confeti" aria-hidden="true">
      {piezas.map((p, i) => (
        <span key={i} style={{
          left: `${p.izq}%`, width: p.ancho, background: p.color,
          animationDelay: `${p.retraso}s`, animationDuration: `${p.duracion}s`, ...v('--g', `${p.giro}deg`),
        }} />
      ))}
    </div>
  );
}
