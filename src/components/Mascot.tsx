// Mascotte originale dessinée au trait : une tirelire à lunettes de soleil.
// Couleur = couleur du texte autour (currentColor), donc elle s'adapte au mode clair et sombre.
export const MASCOT_SVG = `
<g fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M46 112c-2-30 26-52 62-54 38-2 62 18 64 46 2 27-18 46-58 48-40 2-66-12-68-40z"/>
  <path d="M110 59l9-22c2-4 6-4 8 0l9 24"/>
  <path d="M90 61l3-15c1-3 5-3 6 0l5 13"/>
  <ellipse cx="176" cy="106" rx="11" ry="15"/>
  <path d="M173 100v4M179 100v4"/>
  <path d="M134 86h34M136 86l-15-7"/>
  <path d="M136 84h14v10c0 4-3 6-7 6s-7-2-7-6z" fill="currentColor"/>
  <path d="M154 84h14v10c0 4-3 6-7 6s-7-2-7-6z" fill="currentColor"/>
  <path d="M146 128c6 5 14 5 20-2"/>
  <path d="M74 70l22-3"/>
  <path d="M62 146l-2 20h14l2-16M98 151l-1 18h13l1-17M134 148l2 19h13l-2-22"/>
  <path d="M46 104c-12-3-16-12-10-16 5-3 9 3 4 8-3 3-8 3-12 1"/>
  <circle cx="84" cy="34" r="12"/>
  <path d="M84 28v12M80 31c0-2 8-2 8 1s-8 2-8 5 8 3 8 1"/>
  <path d="M70 20l-5-5M100 20l5-5M84 14v-6"/>
</g>`

export function Mascot({ size = 140, className = 'doodle', bob = true }: { size?: number; className?: string; bob?: boolean }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="20 0 180 180"
      aria-hidden
      style={bob ? { animation: 'bob 4s ease-in-out infinite' } : undefined}
      dangerouslySetInnerHTML={{ __html: MASCOT_SVG }}
    />
  )
}
