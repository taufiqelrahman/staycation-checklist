import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createChecklist, listMyChecklists } from '../lib/api'
import { useAuth } from '../lib/auth-context'
import { getRecent, parseChecklistCode, rememberChecklist } from '../lib/identity'
import { useT } from '../lib/i18n'
import type { MyChecklist } from '../lib/types'
import { ErrorMsg, Loading } from '../components/ui'

export function HomePage() {
  const navigate = useNavigate()
  const { t } = useT()
  const { user, loading: authLoading } = useAuth()
  const [newTitle, setNewTitle] = useState('')
  const [openInput, setOpenInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [recent] = useState(getRecent)
  const [mine, setMine] = useState<MyChecklist[] | null>(null)

  // Checklists owned by the signed-in account (any device).
  useEffect(() => {
    if (authLoading) return
    if (!user) {
      setMine(null)
      return
    }
    listMyChecklists()
      .then(setMine)
      .catch((e) => setError(e))
  }, [user, authLoading])

  async function onCreate(e: FormEvent) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    setBusy(true)
    setError(null)
    try {
      const code = await createChecklist(title)
      rememberChecklist(code, title)
      navigate(`/c/${code}`)
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  function onOpen(e: FormEvent) {
    e.preventDefault()
    setError(null)
    const code = parseChecklistCode(openInput)
    if (!code) {
      setError(new Error(t('home.invalidCode')))
      return
    }
    navigate(`/c/${code}`)
  }

  return (
    <div className="stack-lg">
      <section className="card">
        <p className="muted small">{t('home.intro')}</p>
      </section>

      <section className="card">
        <h2>{t('home.createTitle')}</h2>
        <form className="row gap-sm" onSubmit={onCreate}>
          <input
            className="input grow"
            placeholder={t('home.createPlaceholder')}
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            maxLength={200}
          />
          <button className="btn btn-primary" type="submit" disabled={!newTitle.trim() || busy}>
            {busy ? t('home.creating') : t('home.create')}
          </button>
        </form>
      </section>

      <section className="card">
        <h2>{t('home.openTitle')}</h2>
        <form className="row gap-sm" onSubmit={onOpen}>
          <input
            className="input grow"
            placeholder={t('home.openPlaceholder')}
            value={openInput}
            onChange={(e) => setOpenInput(e.target.value)}
          />
          <button className="btn" type="submit" disabled={!openInput.trim()}>
            {t('home.open')}
          </button>
        </form>
      </section>

      {user && (
        <section className="card">
          <h2>{t('home.mineTitle')}</h2>
          {mine === null ? (
            <Loading />
          ) : mine.length === 0 ? (
            <p className="muted">{t('home.noMine')}</p>
          ) : (
            <ul className="list">
              {mine.map((c) => (
                <li key={c.share_code} className="list-row">
                  <Link to={`/c/${c.share_code}`} className="strong trip-link grow">
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="card">
        <h2>{t('home.recentTitle')}</h2>
        {recent.length === 0 ? (
          <p className="muted">{t('home.noRecent')}</p>
        ) : (
          <ul className="list">
            {recent.map((r) => (
              <li key={r.code} className="list-row">
                <Link to={`/c/${r.code}`} className="strong trip-link grow">
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ErrorMsg error={error} />
    </div>
  )
}
