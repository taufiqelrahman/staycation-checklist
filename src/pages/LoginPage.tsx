import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useT } from '../lib/i18n'
import { ErrorMsg } from '../components/ui'
import { LanguageSwitcher } from '../components/LanguageSwitcher'

export function LoginPage() {
  const { user, loading, signInWithGoogle } = useAuth()
  const { t } = useT()
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)

  if (!loading && user) return <Navigate to="/" replace />

  async function onLogin() {
    setError(null)
    setBusy(true)
    try {
      await signInWithGoogle()
    } catch (e) {
      setError(e)
      setBusy(false)
    }
  }

  return (
    <div className="login">
      <div className="login-card">
        <div className="row login-lang">
          <LanguageSwitcher />
        </div>
        <div className="login-emoji">🧳</div>
        <h1>{t('login.title')}</h1>
        <p className="muted">{t('login.tagline')}</p>
        <button className="btn btn-primary btn-block" onClick={onLogin} disabled={busy || loading}>
          {busy ? t('login.redirecting') : t('login.signIn')}
        </button>
        <ErrorMsg error={error} />
      </div>
    </div>
  )
}
