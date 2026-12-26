import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  addTripItem,
  deleteTrip,
  deleteTripItem,
  getChecklist,
  getTrip,
  listTripItems,
  resetTripChecks,
  setTripItemDone,
  startTrip,
  updateTripItemText,
  updateTripTitle,
} from '../lib/api'
import { useProfiles, useRealtime } from '../lib/hooks'
import { formatDate } from '../lib/format'
import { localeOf, useT } from '../lib/i18n'
import type { Trip, TripItem } from '../lib/types'
import { Byline, ErrorMsg, Loading, ProgressBar } from '../components/ui'

export function TripPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { t, lang } = useT()
  const { profiles } = useProfiles()

  const [trip, setTrip] = useState<Trip | null>(null)
  const [items, setItems] = useState<TripItem[] | null>(null)
  const [templateId, setTemplateId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [newItem, setNewItem] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const [error, setError] = useState<unknown>(null)

  const load = useCallback(async () => {
    try {
      const tr = await getTrip(id)
      const list = await listTripItems(id)
      setTrip(tr)
      setTitle(tr.title)
      setItems(list)
      setError(null)
    } catch (e) {
      setError(e)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  // Check whether the source template still exists (needed for "Start again from template")
  useEffect(() => {
    if (!trip?.checklist_id) {
      setTemplateId(null)
      return
    }
    getChecklist(trip.checklist_id)
      .then((c) => setTemplateId(c.id))
      .catch(() => setTemplateId(null))
  }, [trip?.checklist_id])

  useRealtime('trip_items', `trip_id=eq.${id}`, load)
  useRealtime('trips', `id=eq.${id}`, load)

  const { done, total } = useMemo(() => {
    const list = items ?? []
    return { done: list.filter((i) => i.is_done).length, total: list.length }
  }, [items])

  async function run(action: () => Promise<unknown>) {
    try {
      await action()
      await load()
    } catch (e) {
      setError(e)
    }
  }

  async function onRename() {
    const v = title.trim()
    if (!trip || !v || v === trip.title) return
    await run(() => updateTripTitle(id, v))
  }

  async function onToggle(item: TripItem) {
    await run(() => setTripItemDone(item.id, !item.is_done))
  }

  async function onAddItem(e: FormEvent) {
    e.preventDefault()
    const text = newItem.trim()
    if (!text) return
    setNewItem('')
    await run(() => addTripItem(id, text))
  }

  async function onSaveEdit(itemId: string) {
    const text = editText.trim()
    setEditingId(null)
    if (!text) return
    await run(() => updateTripItemText(itemId, text))
  }

  async function onDeleteItem(itemId: string) {
    await run(() => deleteTripItem(itemId))
  }

  async function onReset() {
    if (!window.confirm(t('trip.confirmClear'))) return
    await run(() => resetTripChecks(id))
  }

  async function onRestartFromTemplate() {
    if (!templateId) return
    try {
      const base = trip?.title ?? t('trip.defaultTitle')
      const newId = await startTrip(templateId, `${base} · ${formatDate(new Date().toISOString(), localeOf(lang))}`)
      navigate(`/trips/${newId}`)
    } catch (e) {
      setError(e)
    }
  }

  async function onDeleteTrip() {
    if (!window.confirm(t('trip.confirmDelete'))) return
    try {
      await deleteTrip(id)
      navigate('/')
    } catch (e) {
      setError(e)
    }
  }

  if (!trip && !error) return <Loading />

  return (
    <div className="stack-lg">
      <div className="row gap-sm">
        <Link to="/" className="btn btn-ghost btn-sm">
          {t('common.back')}
        </Link>
      </div>

      {trip && (
        <section className="card">
          <label className="label" htmlFor="trip-title">
            {t('trip.name')}
          </label>
          <input
            id="trip-title"
            className="input input-lg"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={onRename}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          />
          <p className="muted small">
            <Byline verb="common.createdBy" userId={trip.created_by} at={trip.created_at} profiles={profiles} />
          </p>
          <ProgressBar done={done} total={total} />
          <div className="row gap-sm wrap mt">
            <button className="btn" onClick={onReset} disabled={done === 0}>
              {t('trip.clearChecks')}
            </button>
            {templateId && (
              <button className="btn btn-primary" onClick={onRestartFromTemplate}>
                {t('trip.startAgain')}
              </button>
            )}
          </div>
        </section>
      )}

      <section className="card">
        <h2>{t('trip.checklist')}</h2>
        {items === null ? (
          <Loading />
        ) : items.length === 0 ? (
          <p className="muted">{t('trip.noItems')}</p>
        ) : (
          <ul className="list">
            {items.map((it) => (
              <li key={it.id} className={`list-row list-row-stack ${it.is_done ? 'is-done' : ''}`}>
                <div className="row gap-sm">
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={it.is_done}
                    onChange={() => onToggle(it)}
                    aria-label={it.text}
                  />
                  {editingId === it.id ? (
                    <input
                      className="input grow"
                      autoFocus
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onBlur={() => onSaveEdit(it.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
                        if (e.key === 'Escape') setEditingId(null)
                      }}
                    />
                  ) : (
                    <button
                      className="item-text grow"
                      onClick={() => {
                        setEditingId(it.id)
                        setEditText(it.text)
                      }}
                      title={t('common.clickToEdit')}
                    >
                      {it.text}
                    </button>
                  )}
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => onDeleteItem(it.id)}
                    aria-label={t('common.deleteItem')}
                  >
                    ✕
                  </button>
                </div>
                <div className="byline-stack">
                  {it.is_done && it.done_at ? (
                    <Byline verb="common.checkedBy" userId={it.done_by} at={it.done_at} profiles={profiles} />
                  ) : (
                    <Byline verb="common.addedBy" userId={it.created_by} at={it.created_at} profiles={profiles} />
                  )}
                  {it.updated_by && it.updated_at > it.created_at && !it.is_done && (
                    <Byline verb="common.editedBy" userId={it.updated_by} at={it.updated_at} profiles={profiles} />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <form className="row gap-sm mt" onSubmit={onAddItem}>
          <input
            className="input grow"
            placeholder={t('trip.addPlaceholder')}
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
          />
          <button className="btn" type="submit" disabled={!newItem.trim()}>
            {t('common.add')}
          </button>
        </form>
      </section>

      <section className="card danger-zone">
        <button className="btn btn-danger" onClick={onDeleteTrip}>
          {t('trip.delete')}
        </button>
      </section>

      <ErrorMsg error={error} />
    </div>
  )
}
