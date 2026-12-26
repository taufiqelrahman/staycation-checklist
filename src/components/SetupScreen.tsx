import { useT } from '../lib/i18n'
import { LanguageSwitcher } from './LanguageSwitcher'

export function SetupScreen() {
  const { t } = useT()
  return (
    <div className="login">
      <div className="login-card setup">
        <div className="row login-lang">
          <LanguageSwitcher />
        </div>
        <div className="login-emoji">⚙️</div>
        <h1>{t('setup.title')}</h1>
        <p className="muted">{t('setup.body')}</p>
        <ol>
          <li>{t('setup.step1')}</li>
          <li>{t('setup.step2')}</li>
          <li>{t('setup.step3')}</li>
        </ol>
        <p className="muted small">{t('setup.guide')}</p>
      </div>
    </div>
  )
}
