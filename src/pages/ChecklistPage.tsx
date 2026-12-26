import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  addChecklistItem,
  deleteChecklist,
  deleteChecklistItem,
  getChecklist,
  renameChecklist,
  startTrip,
  updateChecklistItem,
} from '../lib/api'
import { usePolling } from '../lib/hooks'
import { splitItems } from '../lib/items'
import { forgetChecklist, rememberChecklist } from '../lib/identity'
import { formatDate } from '../lib/format'
import { localeOf, useT } from '../lib/i18n'
import type { ChecklistDetail } from '../lib/types'
import { Byline, ErrorMsg, Loading, ProgressBar } from '../components/ui'

export function ChecklistPage() {
  const { code = '' } = useParams()
  const navigate = useNavigate()
  const { t, lang } = useT()

  const [data, setData] = useState<ChecklistDetail | null>(null)
  const [error, setError] = useState<unknown>(null)
  const [title, setTitle] = useState('')
  const titleFocused = useRef(false)
  const [newItem, setNewItem] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  const load = useCallback(async () => {
    try {
      const d = await getChecklist(code)
      setData(d)
      setError(null)
      if (!titleFocused.current) setTitle(d.checklist.title)
    } catch (e) {
      setError(e)
    }
  }, [code])

  useEffect(() => {
    load()
  }, [load])

  usePolling(load, 5000)

  // Remember this checklist on this device (for the "Opened on this device" list).
  useEffect(() => {
    if (data) rememberChecklist(data.checklist.share_code, data.checklist.title)
  }, [data?.checklist.share_code, data?.checklist.title]) // eslint-disable-line react-hooks/exhaustive-deps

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
    if (!data || !v || v === data.checklist.title) return
    await run(() => renameChecklist(code, v))
  }

  // One item per line, so pasting a list adds all of them in order.
  async function onAddItem() {
    const lines = splitItems(newItem)
    if (lines.length === 0) return
    setNewItem('')
    await run(async () => {
      for (const text of lines) await addChecklistItem(code, text)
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
    await run(() => updateChecklistItem(itemId, text))
  }

  async function onStartTrip() {
    if (!data) return
    setBusy(true)
    try {
      const name = `${data.checklist.title} · ${formatDate(new Date().toISOString(), localeOf(lang))}`
      const tripId = await startTrip(code, name)
      navigate(`/t/${tripId}`)
    } catch (e) {
      setError(e)
      setBusy(false)
    }
  }

  async function onCopy() {
    const url = `${window.location.origin}/c/${code}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt(t('checklist.shareTitle'), url)
    }
  }

  async function onDelete() {
    if (!window.confirm(t('checklist.confirmDelete'))) return
    try {
      await deleteChecklist(code)
      forgetChecklist(code)
      navigate('/')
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

  const { checklist, items, trips } = data
  const shareUrl = `${window.location.origin}/c/${code}`

  return (
    <div className="stack-lg">
      <div className="row gap-sm">
        <Link to="/" className="btn btn-ghost btn-sm">
          {t('common.goHome')}
        </Link>
      </div>

      <section className="card">
        <label className="label" htmlFor="cl-title">
          {t('checklist.nameLabel')}
        </label>
        <input
          id="cl-title"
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
          <Byline verb="common.createdBy" name={checklist.created_by_name} at={checklist.created_at} />
        </p>

        <div className="share-box mt">
          <span className="label">{t('checklist.shareTitle')}</span>
          <div className="row gap-sm">
            <code className="share-link grow">{shareUrl}</code>
            <button className="btn btn-sm" onClick={onCopy}>
              {copied ? t('common.copied') : t('common.copy')}
            </button>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>{t('checklist.items')}</h2>
        {items.length === 0 ? (
          <p className="muted">{t('checklist.noItems')}</p>
        ) : (
          <ul className="list">
            {items.map((it) => (
              <li key={it.id} className="list-row list-row-stack">
                {editingId === it.id ? (
                  <input
                    className="input"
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
                  <div className="row gap-sm">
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
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => run(() => deleteChecklistItem(it.id))}
                      aria-label={t('common.deleteItem')}
                    >
                      ✕
                    </button>
                  </div>
                )}
                <Byline verb="common.addedBy" name={it.created_by_name} at={it.created_at} />
                {it.updated_at > it.created_at && (
                  <Byline verb="common.editedBy" name={it.updated_by_name} at={it.updated_at} />
                )}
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
              placeholder={t('checklist.addPlaceholder')}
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

      <section className="card">
        <div className="row between">
          <h2>{t('checklist.tripsTitle')}</h2>
          <button className="btn btn-primary btn-sm" onClick={onStartTrip} disabled={busy}>
            {busy ? t('checklist.startingTrip') : t('checklist.startTrip')}
          </button>
        </div>
        {trips.length === 0 ? (
          <p className="muted">{t('checklist.noTrips')}</p>
        ) : (
          <ul className="list">
            {trips.map((tr) => (
              <li key={tr.id} className="list-row list-row-stack">
                <Link to={`/t/${tr.id}`} className="strong trip-link">
                  {tr.title}
                </Link>
                <ProgressBar done={tr.done} total={tr.total} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card danger-zone">
        <button className="btn btn-danger" onClick={onDelete}>
          {t('checklist.delete')}
        </button>
      </section>

      <ErrorMsg error={error} />
    </div>
  )
}
