import { LANGS, useT, type Lang } from '../lib/i18n'

const NAMES: Record<Lang, string> = {
  en: 'English',
  id: 'Bahasa Indonesia',
}

export function LanguageSwitcher() {
  const { lang, setLang, t } = useT()

  return (
    <div className="lang-switch" role="group" aria-label={t('lang.label')}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          className={`lang-btn ${lang === l ? 'active' : ''}`}
          aria-pressed={lang === l}
          title={NAMES[l]}
          onClick={() => setLang(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
