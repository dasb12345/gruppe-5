import { Link } from 'react-router-dom'
import './AppHeader.css'

interface AppHeaderProps {
  subtitle?: string
  backTo?: string
  backLabel?: string
  /** Larger brand treatment for the home screen */
  hero?: boolean
}

export function AppHeader({
  subtitle,
  backTo,
  backLabel = 'Back',
  hero = false,
}: AppHeaderProps) {
  return (
    <header className={`app-header${hero ? ' app-header--hero' : ''}`}>
      <div className="app-header__brand-block">
        <Link to="/" className="app-header__brand">
          Arena
        </Link>
        {subtitle && <p className="app-header__subtitle">{subtitle}</p>}
      </div>
      {backTo ? (
        <Link to={backTo} className="app-header__back">
          ← {backLabel}
        </Link>
      ) : null}
    </header>
  )
}
