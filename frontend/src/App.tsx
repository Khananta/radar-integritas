import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { Admin } from './pages/Admin'
import { CekLaporan } from './pages/CekLaporan'
import { Edukasi } from './pages/Edukasi'
import { Gerakan } from './pages/Gerakan'
import { Home } from './pages/Home'
import { Lapor } from './pages/Lapor'
import { Login } from './pages/Login'
import { Radar } from './pages/Radar'

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111318]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#ED1E28] focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white"
      >
        Lewati ke konten utama
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <PublicLayout>
              <Home />
            </PublicLayout>
          }
        />
        <Route
          path="/lapor"
          element={
            <PublicLayout>
              <Lapor />
            </PublicLayout>
          }
        />
        <Route
          path="/cek-laporan"
          element={
            <PublicLayout>
              <CekLaporan />
            </PublicLayout>
          }
        />
        <Route
          path="/radar"
          element={
            <PublicLayout>
              <Radar />
            </PublicLayout>
          }
        />
        <Route
          path="/gerakan"
          element={
            <PublicLayout>
              <Gerakan />
            </PublicLayout>
          }
        />
        <Route
          path="/edukasi"
          element={
            <PublicLayout>
              <Edukasi />
            </PublicLayout>
          }
        />
        {/* Split-Card Login (Full Viewport) */}
        <Route path="/masuk" element={<Login />} />
        {/* SaaS App Shell khusus Moderator */}
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
