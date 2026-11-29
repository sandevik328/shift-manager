import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { LogoIcon } from './Icons'

export default function Navbar() {
  const { user, logout } = useAuth()
  // On phones the menu is hidden behind a button; this state remembers if it is open
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => setIsMenuOpen(false)

  return (
    <nav className="navbar navbar-expand-md app-navbar sticky-top">
      <div className="container">
        <NavLink className="navbar-brand d-flex align-items-center gap-2" to="/" onClick={closeMenu}>
          <span className="brand-mark">
            <LogoIcon />
          </span>
          Shift Manager
        </NavLink>

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="main-menu"
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse ${isMenuOpen ? 'show' : ''}`} id="main-menu">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end onClick={closeMenu}>
                Dashboard
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/shifts" onClick={closeMenu}>
                Shifts
              </NavLink>
            </li>
          </ul>

          <div className="d-flex flex-column flex-md-row align-items-md-center gap-2 py-2 py-md-0">
            {/* A long name is cut with "..." so the Log out button always stays visible */}
            <span className="text-secondary small text-truncate navbar-user" title={user?.name}>
              {user?.name}
            </span>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
