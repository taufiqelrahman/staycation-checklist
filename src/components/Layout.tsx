import { useState, type ChangeEvent } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { useAuth, googleName } from '../lib/auth-context'
import { getStoredName, setAuthorName } from '../lib/identity'
import { useT } from '../lib/i18n'
import { ErrorMsg } from './ui'
import { LanguageSwitcher } from './LanguageSwitcher'

export function Layout() {
  const { t } = useT()
  const { user, loading, signInWithGoogle, signOut } = useAuth()
  const [name, setName] = useState(getStoredName)
  const [authError, setAuthError] = useState<unknown>(null)

  function onNameChange(e: ChangeEvent<HTMLInputElement>) {
    setName(e.target.value)
    setAuthorName(e.target.value)
  }

  async function onSignIn() {
    setAuthError(null)
    try {
      await signInWithGoogle()
    } catch (e) {
      setAuthError(e)
    }
  }

  async function onSignOut() {
    setAuthError(null)
    try {
      await signOut()
    } catch (e) {
      setAuthError(e)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="brand">
          🧳 Staycation
        </Link>
        <div className="me">
          <LanguageSwitcher />
          {/* Signed in: the Google name is used, so the name box is hidden. */}
          {!loading && user ? (
            <>
              <span className="me-name" title={googleName(user) ?? ''}>
                {googleName(user)}
              </span>
              <button className="btn btn-sm" onClick={onSignOut}>
                {t('auth.signOut')}
              </button>
            </>
          ) : (
            <>
              {!loading && (
                <button className="btn btn-sm" onClick={onSignIn}>
                  {t('google.signIn')}
                </button>
              )}
              <input
                className="input name-input"
                value={name}
                onChange={onNameChange}
                placeholder={t('header.yourNamePlaceholder')}
                aria-label={t('header.yourName')}
                maxLength={40}
              />
            </>
          )}
        </div>
      </header>
      {authError ? (
        <div className="container">
          <ErrorMsg error={authError} />
        </div>
      ) : null}
      <main className="container">
        <Outlet />
      </main>
    </div>
  )
}
