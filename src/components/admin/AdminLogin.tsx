import { motion } from 'motion/react'
import { useId, useState, type FormEvent } from 'react'

const DEMO_PASSWORD = 'demo123'

interface AdminLoginProps {
  onSuccess: () => void
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const inputId = useId()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (password !== DEMO_PASSWORD) {
      setError('Kata sandi demo belum tepat.')
      return
    }
    setError('')
    onSuccess()
  }

  return (
    <motion.form
      className="card login-card"
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h2 className="ct">Masuk demo petugas</h2>
      <p className="muted">
        Gunakan kata sandi demo: <b>demo123</b>
      </p>
      <div className="field">
        <label htmlFor={inputId}>Kata sandi demo</label>
        <input
          id={inputId}
          type="password"
          autoComplete="off"
          value={password}
          onChange={event => setPassword(event.target.value)}
          placeholder="Masukkan kata sandi demo"
        />
      </div>
      <button className="btn" type="submit">
        Masuk dashboard
      </button>
      {error && (
        <p className="bad-t" role="alert">
          {error}
        </p>
      )}
    </motion.form>
  )
}
