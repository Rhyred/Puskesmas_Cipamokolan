import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AdminDashboard } from '../components/admin/AdminDashboard'
import { AdminLogin } from '../components/admin/AdminLogin'
import { PageIntro } from '../components/layout/PageIntro'
import { clearPatientCache } from '../hooks/usePatients'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export function AdminPage() {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    const client = supabase
    if (!client) {
      setIsLoading(false)
      return
    }

    let active = true
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return
      if (event === 'INITIAL_SESSION') return
      setSession(nextSession)
      setAuthError('')
      setIsLoading(false)
    })

    void client.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (!active) return
        if (error) {
          setAuthError(`Gagal memeriksa sesi: ${error.message}`)
          setSession(null)
        } else if (data.session) {
          const { data: userData, error: userError } = await client.auth.getUser(data.session.access_token)
          if (!active) return
          if (userError || userData.user?.id !== data.session.user.id) {
            setAuthError(`Sesi petugas tidak dapat diverifikasi${userError ? `: ${userError.message}` : '.'}`)
            setSession(null)
          } else {
            setSession(data.session)
          }
        } else {
          setSession(null)
        }
        setIsLoading(false)
      })
      .catch(reason => {
        if (!active) return
        setAuthError(reason instanceof Error ? reason.message : 'Tidak dapat memeriksa sesi petugas.')
        setIsLoading(false)
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  async function handleLogout() {
    if (!supabase || !session) return
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(`Gagal keluar: ${error.message}`)
    clearPatientCache(session.user.id)
  }

  return (
    <>
      <PageIntro
        tag="Area khusus petugas"
        title="Dashboard petugas"
        description="Kelola data pasien, riwayat pemeriksaan, tindak lanjut, rekap, dan materi edukasi."
      />
      {!isSupabaseConfigured && (
        <div className="notice" role="alert">
          Supabase belum dikonfigurasi. Atur <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code>{' '}
          sebelum menggunakan halaman petugas.
        </div>
      )}
      {authError && (
        <p className="bad-t" role="alert">
          {authError}
        </p>
      )}
      {isLoading ? (
        <p className="muted" role="status">
          Memeriksa sesi petugas…
        </p>
      ) : session ? (
        <AdminDashboard userId={session.user.id} onLogout={handleLogout} />
      ) : (
        isSupabaseConfigured && <AdminLogin />
      )}
    </>
  )
}
