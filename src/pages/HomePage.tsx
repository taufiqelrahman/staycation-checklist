import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  createChecklist,
  listChecklists,
  listTripItemStatus,
  listTrips,
  startTrip,
} from '../lib/api'
import { useRealtime } from '../lib/hooks'
import { formatDate } from '../lib/format'
import { localeOf, useT } from '../lib/i18n'
import type { Checklist, Trip } from '../lib/types'
import { ErrorMsg, Loading, ProgressBar } from '../components/ui'

interface Progress {
  done: number
  total: number
}

export function HomePage() {
  const navigate = useNavigate()
  const { t, lang } = useT()
  const [checklists, setChecklists] = useState<Checklist[] | null>(null)
  const [trips, setTrips] = useState<Trip[] | null>(null)
  const [progress, setProgress] = useState<Record<string, Progress>>({})
  const [error, setError] = useState<unknown>(null)
  const [newTitle, setNewTitle] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [c, tr, items] = await Promise.all([listChecklists(), listTrips(), listTripItemStatus()])
      const prog: Record<string, Progress> = {}
      for (const it of items) {
        const p = (prog[it.trip_id] ??= { done: 0, total: 0 })
        p.total += 1
        if (it.is_done) p.done += 1
      }
      setChecklists(c)
      setTrips(tr)
      setProgress(prog)
      setError(null)
    } catch (e) {
      setError(e)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useRealtime('checklists', undefined, load)
  useRealtime('trips', undefined, load)
  useRealtime('trip_items', undefined, load)

  async function onCreateChecklist(e: FormEvent) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    try {
      const created = await createChecklist(title)
      setNewTitle('')
      navigate(`/templates/${created.id}`)
    } catch (err) {
      setError(err)
    }
  }

  async function onStart(c: Checklist) {
    setBusyId(c.id)
    try {
      const title = `${c.title} · ${formatDate(new Date().toISOString(), localeOf(lang))}`
      const tripId = await startTrip(c.id, title)
      navigate(`/trips/${tripId}`)
    } catch (err) {
      setError(err)
      setBusyId(null)
    }
  }

  return (
    <div className="stack-lg">
      <section className="card">
        <h2>{t('home.startTitle')}</h2>
        <p className="muted small">{t('home.startHint')}</p>

        {checklists === null ? (
          <Loading />
        ) : checklists.length === 0 ? (
          <p className="muted">{t('home.noTemplates')}</p>
        ) : (
          <ul className="list">
            {checklists.map((c) => (
              <li key={c.id} className="list-row">
                <span className="grow strong">{c.title}</span>
                <Link className="btn btn-ghost btn-sm" to={`/templates/${c.id}`}>
                  {t('home.edit')}
                </Link>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => onStart(c)}
                  disabled={busyId === c.id}
                >
                  {busyId === c.id ? t('home.creating') : t('home.start')}
                </button>
              </li>
            ))}
          </ul>
        )}

        <form className="row gap-sm mt" onSubmit={onCreateChecklist}>
          <input
            className="input grow"
            placeholder={t('home.newTemplatePlaceholder')}
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <button className="btn" type="submit" disabled={!newTitle.trim()}>
            {t('home.createTemplate')}
          </button>
        </form>
      </section>

      <section className="card">
        <h2>{t('home.tripsTitle')}</h2>
        {trips === null ? (
          <Loading />
        ) : trips.length === 0 ? (
          <p className="muted">{t('home.noTrips')}</p>
        ) : (
          <ul className="list">
            {trips.map((tr) => {
              const p = progress[tr.id] ?? { done: 0, total: 0 }
              return (
                <li key={tr.id} className="list-row list-row-stack">
                  <Link to={`/trips/${tr.id}`} className="strong trip-link">
                    {tr.title}
                  </Link>
                  <ProgressBar done={p.done} total={p.total} />
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <ErrorMsg error={error} />
    </div>
  )
}
