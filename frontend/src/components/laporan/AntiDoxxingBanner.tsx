import { SolidAlertIcon } from '../ui/SolidIcons'

export function AntiDoxxingBanner() {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4"
    >
      <SolidAlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#ED1E28]" />
      <div className="text-sm leading-relaxed">
        <p className="font-semibold text-[#991B1B]">
          Peringatan Anti-Doxxing
        </p>
        <p className="mt-1 text-[#7F1D1D]">
          Dilarang mencantumkan nama lengkap pelaku, NIM, akun media sosial, atau detail
          pribadi pihak lain. Platform ini memetakan pola isu secara kolektif, bukan alat
          penindakan individu.
        </p>
      </div>
    </div>
  )
}
