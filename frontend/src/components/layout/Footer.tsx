import { Link } from 'react-router-dom'
import { BrandLogo } from '../ui/BrandLogo'
import { SolidArrowRightIcon } from '../ui/SolidIcons'

export function Footer() {
  return (
    <footer className="no-print bg-[#F7F8FA] pt-14">
      {/* Dark CTA Banner */}
      <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden rounded-3xl px-6 py-12 text-center sm:px-12 sm:py-16"
          style={{
            background:
              'radial-gradient(80% 100% at 50% 0%, rgba(237,30,40,0.28) 0%, rgba(17,19,24,0.96) 65%, #0D0F14 100%)',
          }}
        >
          <h2 className="mx-auto max-w-xl text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
            Siap berkontribusi menjaga integritas kampus
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
            Laporkan pola kecurangan secara anonim atau pantau status laporan Anda dengan
            kode pelacakan yang aman.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/lapor" className="btn-glass-red w-full sm:w-auto">
              <span>Lapor Isu Sekarang</span>
              <SolidArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              to="/cek-laporan"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-white/20 bg-white/10 px-6 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20 sm:w-auto"
            >
              Cek Kode Laporan
            </Link>
          </div>
        </div>
      </div>

      {/* Full-Width White Footer at the Very Bottom */}
      <div className="border-t border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <BrandLogo />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#525866]">
                RadarIntegritas memetakan isu integritas akademik dan budaya antikorupsi
                di Universitas Telkom Purwokerto secara kolektif, objektif, dan bebas
                identitas pribadi.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
              <div>
                <p className="text-sm font-semibold text-[#111318]">Portal</p>
                <ul className="mt-3 space-y-2.5 text-sm text-[#525866]">
                  <li>
                    <Link to="/" className="transition-colors hover:text-[#ED1E28]">
                      Beranda
                    </Link>
                  </li>
                  <li>
                    <Link to="/lapor" className="transition-colors hover:text-[#ED1E28]">
                      Lapor Isu
                    </Link>
                  </li>
                  <li>
                    <Link to="/cek-laporan" className="transition-colors hover:text-[#ED1E28]">
                      Cek Status Laporan
                    </Link>
                  </li>
                  <li>
                    <Link to="/radar" className="transition-colors hover:text-[#ED1E28]">
                      Radar Data
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-sm font-semibold text-[#111318]">Gerakan</p>
                <ul className="mt-3 space-y-2.5 text-sm text-[#525866]">
                  <li>
                    <Link to="/gerakan" className="transition-colors hover:text-[#ED1E28]">
                      Rencana Aksi
                    </Link>
                  </li>
                  <li>
                    <Link to="/edukasi" className="transition-colors hover:text-[#ED1E28]">
                      Edukasi Pancasila
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-sm font-semibold text-[#111318]">Pengelola</p>
                <ul className="mt-3 space-y-2.5 text-sm text-[#525866]">
                  <li>
                    <Link to="/masuk" className="transition-colors hover:text-[#ED1E28]">
                      Masuk Moderator
                    </Link>
                  </li>
                  <li>
                    <Link to="/admin" className="transition-colors hover:text-[#ED1E28]">
                      Dashboard Admin
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[#EEF0F4] pt-6 text-[13px] text-[#868C98] sm:flex-row sm:items-center">
            <p>2026 RadarIntegritas, Program Studi Informatika Universitas Telkom Purwokerto</p>
            <p>Prinsip Privacy by Design &amp; Anti-Doxxing</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
