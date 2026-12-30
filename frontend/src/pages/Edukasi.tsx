import { Link } from 'react-router-dom'
import {
  SolidArrowRightIcon,
  SolidBookIcon,
  SolidMegaphoneIcon,
  SolidShieldIcon,
} from '../components/ui/SolidIcons'

const EDU_ARTICLES = [
  {
    icon: SolidShieldIcon,
    title: 'Solidaritas sejati dan stigma cepu',
    body: 'Melindungi teman yang melakukan kecurangan bukanlah solidaritas, melainkan pembiaran yang merugikan lingkungan belajar. Solidaritas sejati adalah keberanian saling mengingatkan untuk jujur tanpa menjatuhkan secara personal.',
  },
  {
    icon: SolidBookIcon,
    title: 'Kecurangan kecil adalah bibit budaya korupsi',
    body: 'Normalisasi titip absen, plagiarisme kode, dan joki tugas melatih toleransi terhadap penyalahgunaan wewenang di dunia kerja. Memutus rantai ini di kampus adalah bagian dari pengamalan nilai Pancasila.',
  },
  {
    icon: SolidMegaphoneIcon,
    title: 'Keterkaitan dengan SDGs tujuan 16',
    body: 'Membangun institusi kampus yang transparan, akuntabel, dan adil selaras dengan Sustainable Development Goals (SDGs) nomor 16 mengenai perdamaian, keadilan, dan kelembagaan yang tangguh.',
  },
]

export function Edukasi() {
  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-[#111318] sm:text-[34px]">
            Memahami Integritas dan Budaya Antikorupsi Kampus
          </h1>
          <p className="mt-2 text-base leading-relaxed text-[#525866]">
            Bacaan ringkas untuk membangun kesadaran kolektif mahasiswa Universitas Telkom
            Purwokerto.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {EDU_ARTICLES.map((item) => {
            const Icon = item.icon
            return (
              <article
                key={item.title}
                className="rounded-2xl border border-[#E5E7EB] bg-[#FAFBFD] p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#ED1E28]">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-5 text-lg font-semibold text-[#111318]">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#525866]">{item.body}</p>
              </article>
            )
          })}
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 rounded-3xl border border-[#E5E7EB] bg-[#F7F8FA] p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-lg font-semibold text-[#111318]">
              Menemukan pola kecurangan di kampus
            </h2>
            <p className="mt-1 text-sm text-[#525866]">
              Laporkan secara anonim tanpa menyebutkan identitas pribadi siapa pun.
            </p>
          </div>
          <Link to="/lapor" className="btn-glass-red w-full sm:w-auto">
            <span>Lapor Isu</span>
            <SolidArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
