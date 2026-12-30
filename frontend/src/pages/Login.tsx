import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { BrandLogo } from '../components/ui/BrandLogo'
import { SolidAlertIcon, SolidArrowRightIcon } from '../components/ui/SolidIcons'
import { adminLogin, setAdminSession } from '../lib/api'

const loginSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function Login() {
  const navigate = useNavigate()
  const [authError, setAuthError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null)
    try {
      const res = await adminLogin(values.email, values.password)
      setAdminSession(res.token, res.admin)
      navigate('/admin', { replace: true })
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Gagal masuk ke akun moderator.')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F6F9] p-4 sm:p-6 lg:p-10">
      {/* Split-Screen Card (Reference 3) */}
      <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-[28px] border border-[#E5E7EB] bg-white shadow-[0_24px_60px_-24px_rgba(17,19,24,0.18)] md:grid-cols-12">
        {/* Left Visual Panel: Telkom Red / Maroon Organic Gradient */}
        <div
          className="relative flex flex-col justify-between p-8 text-white sm:p-10 md:col-span-5"
          style={{
            background:
              'radial-gradient(120% 90% at 15% 10%, #FF6B73 0%, #ED1E28 42%, #8A1118 82%, #3D070B 100%)',
          }}
        >
          <div className="relative z-10">
            <BrandLogo inverted showWordmark={false} size="lg" />
          </div>

          <div className="relative z-10 mt-14 md:mt-0">
            <p className="text-xs font-medium text-white/80">
              Panel Moderator Kampus
            </p>
            <h2 className="mt-2 text-2xl font-semibold leading-snug tracking-[-0.02em] text-white">
              Akses pusat moderasi dan pemetaan integritas kampus
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-white/75">
              Tinjau laporan masuk secara objektif, jaga privasi pelapor, dan cetak
              rekapitulasi resmi dengan satu klik.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-8 sm:p-10 md:col-span-7">
          <div>
            <BrandLogo size="sm" />
            <h1 className="mt-6 text-2xl font-semibold tracking-[-0.02em] text-[#111318]">
              Masuk Akun Moderator
            </h1>
            <p className="mt-1.5 text-sm text-[#525866]">
              Kelola antrean laporan, rencana gerakan, dan cetak rekap data kampus.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#111318]">
                Email moderator
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="admin@radarintegritas.id"
                {...register('email')}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D1D5DB] bg-white px-4 text-sm text-[#111318] focus:border-[#ED1E28] focus:outline-none focus:ring-2 focus:ring-[#ED1E28]/15"
              />
              {errors.email && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[#B91C1C]">
                  <SolidAlertIcon className="h-4 w-4 shrink-0" />
                  <span>{errors.email.message}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#111318]">
                Kata sandi
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                {...register('password')}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D1D5DB] bg-white px-4 text-sm text-[#111318] focus:border-[#ED1E28] focus:outline-none focus:ring-2 focus:ring-[#ED1E28]/15"
              />
              {errors.password && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[#B91C1C]">
                  <SolidAlertIcon className="h-4 w-4 shrink-0" />
                  <span>{errors.password.message}</span>
                </p>
              )}
            </div>

            {authError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-[13px] text-[#991B1B]"
              >
                <SolidAlertIcon className="h-4 w-4 shrink-0 text-[#ED1E28]" />
                <span>{authError}</span>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-glass-red w-full"
              >
                <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk ke Dashboard'}</span>
                <SolidArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-[#EEF0F4] pt-5 text-center">
            <Link
              to="/"
              className="text-[13px] font-medium text-[#525866] transition-colors hover:text-[#ED1E28]"
            >
              Kembali ke beranda publik
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
