// Íconos propios de frutos secos que no tienen emoji (almendra, nuez, cajú, pistacho).
// Son SVG sin ids ni gradientes para poder repetirlos decenas de veces en el frasco.

function Almond({ roasted }) {
  const fill = roasted ? "#8E5228" : "#BE7F4C";
  const edge = roasted ? "#5E3317" : "#8A5428";
  const vein = roasted ? "#6B3B1B" : "#9A6134";

  return (
    <>
      <path
        d="M12 1.8C16.9 5.6 19.4 11.3 17.6 16.6 16.3 20.6 7.7 20.6 6.4 16.6 4.6 11.3 7.1 5.6 12 1.8Z"
        fill={fill}
        stroke={edge}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <g fill="none" stroke={vein} strokeWidth="0.8" strokeLinecap="round" opacity="0.85">
        <path d="M12 4.5C10.6 8.5 10.4 13 11.3 18" />
        <path d="M9.3 8.2C8.6 10.8 8.6 13.6 9.2 16.2" />
        <path d="M14.6 8.4C15.3 11 15.2 13.8 14.5 16.4" />
      </g>
      <ellipse cx="9.6" cy="8.6" rx="1.2" ry="2.6" fill="#fff" opacity="0.22" transform="rotate(18 9.6 8.6)" />
    </>
  );
}

function Walnut() {
  return (
    <>
      <path
        d="M12 3.2C14 2.4 16.3 3.2 17.4 4.9 19.6 5.5 20.9 7.9 20.3 10.1 21.3 12.1 20.7 14.7 18.8 15.9 18.6 18.4 16.4 20.3 13.9 19.9 12.8 21.2 11.2 21.2 10.1 19.9 7.6 20.3 5.4 18.4 5.2 15.9 3.3 14.7 2.7 12.1 3.7 10.1 3.1 7.9 4.4 5.5 6.6 4.9 7.7 3.2 10 2.4 12 3.2Z"
        fill="#8A5530"
        stroke="#553017"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <g fill="none" stroke="#5E361B" strokeWidth="0.9" strokeLinecap="round">
        <path d="M12 3.6V19.8" />
        <path d="M9.6 6.2C7.6 7.2 7.8 9.4 9.4 10.2 7.2 11.2 7.4 13.8 9.6 14.4 8.2 15.6 8.8 17.4 10.2 17.8" />
        <path d="M14.4 6.2C16.4 7.2 16.2 9.4 14.6 10.2 16.8 11.2 16.6 13.8 14.4 14.4 15.8 15.6 15.2 17.4 13.8 17.8" />
      </g>
      <ellipse cx="7.6" cy="8" rx="1.3" ry="2" fill="#fff" opacity="0.18" transform="rotate(-20 7.6 8)" />
    </>
  );
}

function Cashew() {
  return (
    <>
      <path
        d="M15.8 3.4C10.4 2.6 5.6 6.5 5.1 11.9 4.6 17.4 9 21.3 14.1 20.8 16.6 20.6 18.6 19 19.1 17.1 19.4 16 18.6 15 17.4 15.1 14.2 15.4 11.4 13.6 11 10.6 10.7 8.2 12.2 6.6 14.8 6.4 16.2 6.3 17.3 5.6 17.3 4.6 17.3 4 16.7 3.5 15.8 3.4Z"
        fill="#EACB92"
        stroke="#B98E52"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M8.2 9.4C7.4 12.4 8.4 15.6 11 17.4"
        fill="none"
        stroke="#C9A168"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <ellipse cx="9.2" cy="7.6" rx="1.6" ry="1" fill="#fff" opacity="0.35" transform="rotate(-35 9.2 7.6)" />
    </>
  );
}

function Pistachio() {
  return (
    <>
      {/* Cáscara */}
      <path
        d="M12 2.4C16.6 2.4 19.4 7.2 19 12.6 18.6 18 15.6 21.4 12 21.4 8.4 21.4 5.4 18 5 12.6 4.6 7.2 7.4 2.4 12 2.4Z"
        fill="#DCC59A"
        stroke="#A88B58"
        strokeWidth="1.1"
      />
      {/* Fruto verde asomando por la abertura */}
      <path
        d="M12 4.2C14.6 5.2 15.8 8.4 15.3 11.8 14.9 14.6 13.6 16.4 12 16.4 10.4 16.4 9.1 14.6 8.7 11.8 8.2 8.4 9.4 5.2 12 4.2Z"
        fill="#86A83F"
        stroke="#5E7A26"
        strokeWidth="0.9"
      />
      {/* Piel violácea del fruto */}
      <path d="M10.2 6.4C11.4 5.6 12.8 5.7 13.8 6.6" fill="none" stroke="#8C5A72" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M12 6.8V14.6" fill="none" stroke="#6E8F2E" strokeWidth="0.7" strokeLinecap="round" />
      <ellipse cx="10.4" cy="9.6" rx="0.8" ry="1.8" fill="#fff" opacity="0.3" />
    </>
  );
}

// Semilla de zapallo pelada: óvalo verde chato con borde más claro.
function PumpkinSeed() {
  return (
    <>
      <path
        d="M12 2.2C16.4 4.2 18.6 9 17.8 14.2 17.2 18.4 14.8 21.4 12 21.6 9.2 21.4 6.8 18.4 6.2 14.2 5.4 9 7.6 4.2 12 2.2Z"
        fill="#7E9B3E"
        stroke="#55702A"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M12 4.6C15 6.4 16.2 10 15.6 14 15.1 17.2 13.7 19.2 12 19.4 10.3 19.2 8.9 17.2 8.4 14 7.8 10 9 6.4 12 4.6Z"
        fill="#93B24C"
      />
      <ellipse cx="10.2" cy="10" rx="1" ry="3" fill="#fff" opacity="0.25" transform="rotate(12 10.2 10)" />
    </>
  );
}

// Semilla de girasol pelada: gota gris clara con una línea al medio.
function SunflowerSeed() {
  return (
    <>
      <path
        d="M12 2C15.2 5.6 16.8 10.4 16.2 15 15.7 18.8 14 21.4 12 21.6 10 21.4 8.3 18.8 7.8 15 7.2 10.4 8.8 5.6 12 2Z"
        fill="#C9C2AE"
        stroke="#8E8670"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path d="M12 5V18.6" fill="none" stroke="#A39B84" strokeWidth="0.8" strokeLinecap="round" />
      <ellipse cx="10.4" cy="10.4" rx="0.8" ry="2.6" fill="#fff" opacity="0.3" />
    </>
  );
}

// Semillas chicas (chía, lino, sésamo): un puñadito de granos del color de cada una.
function SmallSeeds({ fill, edge }) {
  const seeds = [
    [8, 8, -20],
    [15, 7, 25],
    [11.5, 12.5, 5],
    [7, 15.5, 30],
    [16, 14.5, -15],
    [12, 18.5, -35],
  ];
  return (
    <>
      {seeds.map(([cx, cy, angle]) => (
        <ellipse
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          rx="1.9"
          ry="2.9"
          fill={fill}
          stroke={edge}
          strokeWidth="0.7"
          transform={`rotate(${angle} ${cx} ${cy})`}
        />
      ))}
    </>
  );
}

// Chip de banana: rodaja amarilla tostada con el centro marcado.
function BananaChip() {
  return (
    <>
      <circle cx="12" cy="12" r="9.4" fill="#E8C66A" stroke="#B88A2E" strokeWidth="1.1" />
      <circle cx="12" cy="12" r="6.6" fill="#F1D88E" />
      <g fill="#9C6B22">
        <circle cx="12" cy="9.6" r="0.8" />
        <circle cx="14.1" cy="13.2" r="0.8" />
        <circle cx="9.9" cy="13.2" r="0.8" />
      </g>
      <ellipse cx="8.6" cy="7.6" rx="1.4" ry="2.4" fill="#fff" opacity="0.3" transform="rotate(35 8.6 7.6)" />
    </>
  );
}

const SHAPES = {
  almond: () => <Almond />,
  "almond-roasted": () => <Almond roasted />,
  walnut: () => <Walnut />,
  cashew: () => <Cashew />,
  pistachio: () => <Pistachio />,
  "pumpkin-seed": () => <PumpkinSeed />,
  "sunflower-seed": () => <SunflowerSeed />,
  chia: () => <SmallSeeds fill="#5E5B55" edge="#2F2D2A" />,
  flax: () => <SmallSeeds fill="#9A5F2C" edge="#5E3815" />,
  sesame: () => <SmallSeeds fill="#EFE0B8" edge="#B9A475" />,
  "banana-chip": () => <BananaChip />,
};

/**
 * Ícono de un ingrediente: dibujo propio si existe, o emoji.
 * `icon` viene de ingredientIcon(): { type: "svg", kind } o { type: "emoji", char }.
 */
export default function IngredientIcon({ icon, size = 18 }) {
  if (icon.type === "svg" && SHAPES[icon.kind]) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        focusable="false"
        className="block"
      >
        {SHAPES[icon.kind]()}
      </svg>
    );
  }

  return (
    <span aria-hidden="true" className="block leading-none" style={{ fontSize: size * 0.85 }}>
      {icon.char}
    </span>
  );
}
