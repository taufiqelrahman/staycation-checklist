import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  addTripItem,
  deleteTrip,
  deleteTripItem,
  getTrip,
  renameTrip,
  resetTrip,
  setTripItemDone,
  startTrip,
  updateTripItem,
} from '../lib/api'
import { usePolling } from '../lib/hooks'
import { splitItems } from '../lib/items'
import { formatDate } from '../lib/format'
import { localeOf, useT } from '../lib/i18n'
import type { TripDetail, TripItem } from '../lib/types'
import { Byline, ErrorMsg, Loading, ProgressBar } from '../components/ui'

export function TripPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { t, lang } = useT()

  const [data, setData] = useState<TripDetail | null>(null)
  const [error, setError] = useState<unknown>(null)
  const [title, setTitle] = useState('')
  const titleFocused = useRef(false)
  const [newItem, setNewItem] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const d = await getTrip(id)
      setData(d)
      setError(null)
      if (!titleFocused.current) setTitle(d.trip.title)
    } catch (e) {
      setError(e)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  usePolling(load, 5000)

  const { done, total } = useMemo(() => {
    const list: TripItem[] = data?.items ?? []
    return { done: list.filter((i) => i.is_done).length, total: list.length }
  }, [data])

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
    if (!data || !v || v === data.trip.title) return
    await run(() => renameTrip(id, v))
  }

  // One item per line, so pasting a list adds all of them in order.
  async function onAddItem() {
    const lines = splitItems(newItem)
    if (lines.length === 0) return
    setNewItem('')
    await run(async () => {
      for (const text of lines) await addTripItem(id, text)
    })
  }

  function onAddKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter adds; Shift+Enter inserts a new line.
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      onAddItem()
    }
  }

  async function onSaveEdit(itemId: string) {
    const text = editText.trim()
    setEditingId(null)
    if (!text) return
    await run(() => updateTripItem(itemId, text))
  }

  async function onReset() {
    if (!window.confirm(t('trip.confirmClear'))) return
    await run(() => resetTrip(id))
  }

  async function onStartAgain() {
    if (!data?.trip.checklist_code) return
    setBusy(true)
    try {
      const base = data.trip.title || t('trip.defaultTitle')
      const name = `${base} · ${formatDate(new Date().toISOString(), localeOf(lang))}`
      const newId = await startTrip(data.trip.checklist_code, name)
      navigate(`/t/${newId}`)
    } catch (e) {
      setError(e)
      setBusy(false)
    }
  }

  async function onDeleteTrip() {
    if (!window.confirm(t('trip.confirmDelete'))) return
    const back = data?.trip.checklist_code
    try {
      await deleteTrip(id)
      navigate(back ? `/c/${back}` : '/')
    } catch (e) {
      setError(e)
    }
  }

  if (!data) {
    return error ? (
      <div className="stack-lg">
        <Link to="/" className="btn btn-ghost btn-sm">
          {t('common.goHome')}
        </Link>
        <ErrorMsg error={error} />
      </div>
    ) : (
      <Loading />
    )
  }

  const { trip, items } = data
  const code = trip.checklist_code

  return (
    <div className="stack-lg">
      <div className="row gap-sm">
        {code ? (
          <Link to={`/c/${code}`} className="btn btn-ghost btn-sm">
            {t('trip.backToChecklist')}
          </Link>
        ) : (
          <Link to="/" className="btn btn-ghost btn-sm">
            {t('common.goHome')}
          </Link>
        )}
      </div>

      <section className="card">
        <label className="label" htmlFor="trip-title">
          {t('trip.name')}
        </label>
        <input
          id="trip-title"
          className="input input-lg"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => (titleFocused.current = true)}
          onBlur={() => {
            titleFocused.current = false
            onRename()
          }}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          maxLength={200}
        />
        <p className="muted small">
          <Byline verb="common.createdBy" name={trip.created_by_name} at={trip.created_at} />
        </p>
        <ProgressBar done={done} total={total} />
        <div className="row gap-sm wrap mt">
          <button className="btn" onClick={onReset} disabled={done === 0}>
            {t('trip.clearChecks')}
          </button>
          {code && (
            <button className="btn btn-primary" onClick={onStartAgain} disabled={busy}>
              {t('trip.startAgain')}
            </button>
          )}
        </div>
      </section>

      <section className="card">
        <h2>{t('trip.checklist')}</h2>
        {items.length === 0 ? (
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
                    onChange={() => run(() => setTripItemDone(it.id, !it.is_done))}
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
                    onClick={() => run(() => deleteTripItem(it.id))}
                    aria-label={t('common.deleteItem')}
                  >
                    ✕
                  </button>
                </div>
                <div className="byline-stack">
                  {it.is_done && it.done_at ? (
                    <Byline verb="common.checkedBy" name={it.done_by_name} at={it.done_at} />
                  ) : (
                    <Byline verb="common.addedBy" name={it.created_by_name} at={it.created_at} />
                  )}
                  {it.updated_at > it.created_at && !it.is_done && (
                    <Byline verb="common.editedBy" name={it.updated_by_name} at={it.updated_at} />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <form
          className="mt"
          onSubmit={(e) => {
            e.preventDefault()
            onAddItem()
          }}
        >
          <div className="row gap-sm">
            <textarea
              className="input grow"
              rows={2}
              placeholder={t('trip.addPlaceholder')}
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              onKeyDown={onAddKeyDown}
              maxLength={10000}
            />
            <button className="btn" type="submit" disabled={!newItem.trim()}>
              {t('common.add')}
            </button>
          </div>
          <p className="muted small">{t('common.addHint')}</p>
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
