/* Logo "WOK & FUEGO": la O es un wok y sobre él una llama animada (CSS .lg-flame). */
export function Logo({ id }: { id: string }) {
  return (
    <svg className="logo-svg" viewBox="0 0 260 152" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`lf${id}`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#B31140" /><stop offset=".5" stopColor="#FF5A1F" /><stop offset="1" stopColor="#FFC21A" /></linearGradient>
        <linearGradient id={`lc${id}`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFC21A" /><stop offset="1" stopColor="#FFF4C8" /></linearGradient>
        <filter id={`lr${id}`} x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves={2} seed={4} /><feDisplacementMap in="SourceGraphic" scale={2.6} /></filter>
      </defs>
      <g className="lg-flame">
        <path fill={`url(#lf${id})`} d="M131 2C124 17 107 26 105 43c-1 8 4 14 9 16h37c6-4 10-12 6-23-3-8-10-11-10-21-5 6-6 12-7 17-2-11-5-21-9-30z" />
        <path className="f2" fill={`url(#lc${id})`} d="M129 24c-5 10-12 16-11 26 1 5 4 9 6 9h16c4-3 6-8 3-16-2-4-5-6-5-12-3 4-4 8-5 10-1-6-2-11-4-17z" />
      </g>
      <g fill="currentColor" filter={`url(#lr${id})`}>
        <text x="2" y="108" fontFamily="Anton,Impact,sans-serif" fontSize="88" textLength="72" lengthAdjust="spacingAndGlyphs">W</text>
        <path d="M80 60H183Q171 106 131.5 107Q92 106 80 60Z" />
        <path d="M81 63h-6a5 5 0 0 0 0 10h9M182 63h6a5 5 0 0 1 0 10h-9" fill="none" stroke="currentColor" strokeWidth="4" />
        <text x="194" y="108" fontFamily="Anton,Impact,sans-serif" fontSize="88" textLength="64" lengthAdjust="spacingAndGlyphs">K</text>
      </g>
      <path d="M88 66H175" stroke="#000" strokeOpacity=".28" strokeWidth="3" strokeLinecap="round" />
      <text x="130" y="147" textAnchor="middle" fontFamily="Anton,Impact,sans-serif" fontSize="30" letterSpacing="5" fill="#FFC21A">&amp; FUEGO</text>
    </svg>
  )
}
