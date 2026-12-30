interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg'
  showWordmark?: boolean
  inverted?: boolean
}

export function BrandLogo({
  size = 'md',
  showWordmark = true,
  inverted = false,
}: BrandLogoProps) {
  const boxSize =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-11 w-11 rounded-2xl' : 'h-9 w-9 rounded-xl'
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5'

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`flex shrink-0 items-center justify-center shadow-[0_8px_20px_-6px_rgba(237,30,40,0.55)] ring-1 ring-inset ring-white/30 ${boxSize}`}
        style={{
          background: 'linear-gradient(135deg, #FF444E 0%, #ED1E28 52%, #B6252A 100%)',
        }}
        aria-hidden="true"
      >
        {/* Simbol Catatan Solid */}
        <svg viewBox="0 0 24 24" className={`${iconSize} text-white`} fill="currentColor">
          <path d="M6 2a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3h8.17a3 3 0 0 0 2.12-.88l3.83-3.83A3 3 0 0 0 21 15.17V5a3 3 0 0 0-3-3H6Zm2 5.25a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 0 1.5h-6.5A.75.75 0 0 1 8 7.25Zm0 4a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1-.75-.75Zm0 4a.75.75 0 0 1 .75-.75h3.5a.75.75 0 0 1 0 1.5h-3.5a.75.75 0 0 1-.75-.75Zm7 4.69V16a1 1 0 0 1 1-1h3.94L15 19.94Z" />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={`font-display text-[17px] font-semibold tracking-[-0.02em] ${
            inverted ? 'text-white' : 'text-[#111318]'
          }`}
        >
          RadarIntegritas
        </span>
      )}
    </span>
  )
}
