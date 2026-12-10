import { motion } from 'motion/react'
import { useId, useState, type FormEvent } from 'react'
import { supabase } from '../../lib/supabase'

export function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const emailId = useId()
  const passwordId = useId()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!supabase) {
      setError('Supabase belum dikonfigurasi. Hubungi administrator aplikasi.')
      return
    }

    setIsSubmitting(true)
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (signInError) setError(`Gagal masuk: ${signInError.message}`)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Tidak dapat menghubungi layanan autentikasi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.form
      className="card login-card"
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h2 className="ct">Masuk petugas</h2>
      <p className="muted">Gunakan akun petugas yang telah dibuat oleh administrator Supabase.</p>
      <div className="field">
        <label htmlFor={emailId}>Email</label>
        <input
          id={emailId}
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={event => setEmail(event.target.value)}
          placeholder="nama@puskesmas.go.id"
        />
      </div>
      <div className="field">
        <label htmlFor={passwordId}>Kata sandi</label>
        <input
          id={passwordId}
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={event => setPassword(event.target.value)}
          placeholder="Masukkan kata sandi"
        />
      </div>
      <button className="btn" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Memeriksa akun…' : 'Masuk dashboard'}
      </button>
      {error && (
        <p className="bad-t" role="alert">
          {error}
        </p>
      )}
    </motion.form>
  )
}
