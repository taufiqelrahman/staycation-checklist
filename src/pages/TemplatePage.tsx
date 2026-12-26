import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  addChecklistItem,
  deleteChecklist,
  deleteChecklistItem,
  getChecklist,
  listChecklistItems,
  updateChecklistItemText,
  updateChecklistTitle,
} from '../lib/api'
import { useProfiles, useRealtime } from '../lib/hooks'
import { useT } from '../lib/i18n'
import type { Checklist, ChecklistItem } from '../lib/types'
import { Byline, ErrorMsg, Loading } from '../components/ui'

export function TemplatePage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { t } = useT()
  const { profiles } = useProfiles()

  const [checklist, setChecklist] = useState<Checklist | null>(null)
  const [items, setItems] = useState<ChecklistItem[] | null>(null)
  const [title, setTitle] = useState('')
  const [newItem, setNewItem] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const [error, setError] = useState<unknown>(null)

  const load = useCallback(async () => {
    try {
      const [c, list] = await Promise.all([getChecklist(id), listChecklistItems(id)])
      setChecklist(c)
      setTitle(c.title)
      setItems(list)
      setError(null)
    } catch (e) {
      setError(e)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  useRealtime('checklist_items', `checklist_id=eq.${id}`, load)
  useRealtime('checklists', `id=eq.${id}`, load)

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
    if (!checklist || !v || v === checklist.title) return
    await run(() => updateChecklistTitle(id, v))
  }

  async function onAddItem(e: FormEvent) {
    e.preventDefault()
    const text = newItem.trim()
    if (!text) return
    setNewItem('')
    await run(() => addChecklistItem(id, text))
  }

  async function onSaveEdit(itemId: string) {
    const text = editText.trim()
    setEditingId(null)
    if (!text) return
    await run(() => updateChecklistItemText(itemId, text))
  }

  async function onDeleteItem(itemId: string) {
    await run(() => deleteChecklistItem(itemId))
  }

  async function onDeleteChecklist() {
    if (!window.confirm(t('template.confirmDelete'))) return
    try {
      await deleteChecklist(id)
      navigate('/')
    } catch (e) {
      setError(e)
    }
  }

  if (!checklist && !error) return <Loading />

  return (
    <div className="stack-lg">
      <div className="row gap-sm">
        <Link to="/" className="btn btn-ghost btn-sm">
          {t('common.back')}
        </Link>
      </div>

      {checklist && (
        <section className="card">
          <label className="label" htmlFor="tpl-title">
            {t('template.name')}
          </label>
          <input
            id="tpl-title"
            className="input input-lg"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={onRename}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          />
          <p className="muted small">
            <Byline verb="common.createdBy" userId={checklist.created_by} at={checklist.created_at} profiles={profiles} />
          </p>
        </section>
      )}

      <section className="card">
        <h2>{t('template.items')}</h2>
        {items === null ? (
          <Loading />
        ) : items.length === 0 ? (
          <p className="muted">{t('template.noItems')}</p>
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
                      onClick={() => onDeleteItem(it.id)}
                      aria-label={t('common.deleteItem')}
                    >
                      ✕
                    </button>
                  </div>
                )}
                <Byline verb="common.addedBy" userId={it.created_by} at={it.created_at} profiles={profiles} />
                {it.updated_by && it.updated_at > it.created_at && (
                  <Byline verb="common.editedBy" userId={it.updated_by} at={it.updated_at} profiles={profiles} />
                )}
              </li>
            ))}
          </ul>
        )}

        <form className="row gap-sm mt" onSubmit={onAddItem}>
          <input
            className="input grow"
            placeholder={t('template.addPlaceholder')}
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
          />
          <button className="btn" type="submit" disabled={!newItem.trim()}>
            {t('common.add')}
          </button>
        </form>
      </section>

      <section className="card danger-zone">
        <button className="btn btn-danger" onClick={onDeleteChecklist}>
          {t('template.delete')}
        </button>
      </section>

      <ErrorMsg error={error} />
    </div>
  )
}
