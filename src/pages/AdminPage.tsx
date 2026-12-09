import { useState } from 'react'
import { AdminDashboard } from '../components/admin/AdminDashboard'
import { AdminLogin } from '../components/admin/AdminLogin'
import { PageIntro } from '../components/layout/PageIntro'

export function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  return (
    <>
      <PageIntro
        tag="Area khusus petugas"
        title="Dashboard petugas"
        description="Contoh tampilan pemantauan pasien sasaran, pelayanan sesuai standar, dan tindak lanjut. Versi ini memakai data simulasi di browser."
      />
      <div className="notice">
        <b>Mode demonstrasi:</b> dashboard ini belum memiliki autentikasi aman atau database bersama. Jangan memasukkan
        data pasien asli. Penggunaan operasional memerlukan backend, kontrol akses, persetujuan Puskesmas, dan
        perlindungan data.
      </div>
      {isAuthenticated ? (
        <AdminDashboard onLogout={() => setIsAuthenticated(false)} />
      ) : (
        <AdminLogin onSuccess={() => setIsAuthenticated(true)} />
      )}
    </>
  )
}
