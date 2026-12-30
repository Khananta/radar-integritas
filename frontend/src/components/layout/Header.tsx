import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { BrandLogo } from '../ui/BrandLogo'
import { SolidArrowRightIcon, SolidCloseIcon, SolidMenuIcon } from '../ui/SolidIcons'

const NAV_ITEMS = [
  { to: '/', label: 'Beranda' },
  { to: '/radar', label: 'Radar Data' },
  { to: '/cek-laporan', label: 'Cek Laporan' },
  { to: '/gerakan', label: 'Gerakan' },
  { to: '/edukasi', label: 'Edukasi' },
]

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E5E7EB]/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED1E28] focus-visible:ring-offset-2"
        >
          <BrandLogo />
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `inline-flex h-9 items-center rounded-full px-3.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#FEF2F2] text-[#ED1E28]'
                    : 'text-[#525866] hover:bg-[#F7F8FA] hover:text-[#111318]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/masuk"
            className="hidden text-sm font-medium text-[#525866] transition-colors hover:text-[#111318] lg:inline-flex"
          >
            Masuk
          </Link>

          <Link
            to="/lapor"
            onClick={() => setMenuOpen(false)}
            className="btn-glass-red hidden sm:inline-flex"
          >
            <span>Lapor Isu</span>
            <SolidArrowRightIcon className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111318] transition-colors hover:bg-[#F7F8FA] lg:hidden"
          >
            {menuOpen ? (
              <SolidCloseIcon className="h-4 w-4" />
            ) : (
              <SolidMenuIcon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#E5E7EB] bg-white px-4 py-4 lg:hidden">
          <nav aria-label="Navigasi mobile" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-full px-4 text-[15px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#FEF2F2] text-[#ED1E28]'
                      : 'text-[#525866] hover:bg-[#F7F8FA] hover:text-[#111318]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/masuk"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-full px-4 text-[15px] font-medium text-[#525866] hover:bg-[#F7F8FA] hover:text-[#111318]"
            >
              Masuk Moderator
            </NavLink>
            <Link
              to="/lapor"
              onClick={() => setMenuOpen(false)}
              className="btn-glass-red mt-3 w-full"
            >
              <span>Lapor Isu</span>
              <SolidArrowRightIcon className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
