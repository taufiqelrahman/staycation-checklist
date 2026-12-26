import { Link, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useProfiles } from '../lib/hooks'
import { firstName, profileLabel } from '../lib/format'
import { useT } from '../lib/i18n'
import { Avatar } from './ui'
import { LanguageSwitcher } from './LanguageSwitcher'

export function Layout() {
  const { user, signOut } = useAuth()
  const { profiles } = useProfiles()
  const { t } = useT()
  const me = user ? profiles[user.id] : undefined
  const name = profileLabel(me) ?? t('common.member')

  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="brand">
          🧳 Staycation
        </Link>
        <div className="me">
          <LanguageSwitcher />
          <Avatar profile={me} name={name} />
          <span className="me-name">{firstName(name)}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => signOut()}>
            {t('common.signOut')}
          </button>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  )
}
