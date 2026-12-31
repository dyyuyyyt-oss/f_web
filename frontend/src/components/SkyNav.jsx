import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { visibleFeatures } from '../config/features'
import './sky.css'

const paths = {
  home: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
  admin: 'M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM8 12l3 3 5-6',
  down: 'm6 9 6 6 6-6',
  exit: 'M10 4H4v16h6M9 12h12m-5-5 5 5-5 5',
  arrow: 'M5 19 19 5M6 5h13v13',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18',
  clock: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 6v6l4 2',
}

export function SkyIcon({ name, size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

function Account({ user, logout }) {
  const [open, setOpen] = useState(false)
  const panel = useRef(null)
  const trigger = useRef(null)
  useEffect(() => {
    if (!open) return
    const dismiss = e => { if (!panel.current?.contains(e.target)) setOpen(false) }
    const escape = e => {
      if (e.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div className="sky-account" ref={panel} onBlur={e => {
      if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
    }}>
      <button ref={trigger} type="button" className="sky-profile" aria-label={`账号菜单，${user.username}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="sky-avatar">{Array.from(user.username)[0]}</span>
        <span className="sky-name">{user.username}</span>
        <SkyIcon name="down" size={16} />
      </button>
      {open && (
        <div className="sky-popover">
          <span>{user.username}</span>
          <button type="button" onClick={logout}><SkyIcon name="exit" size={16} />退出登录</button>
        </div>
      )}
    </div>
  )
}

export default function SkyNav({ hall = false, landing = false, login = false }) {
  const { user, logout, sessionStatus } = useAuth()
  const admin = sessionStatus === 'verified' && visibleFeatures(user?.role).find(f => f.id === 'admin')
  return (
    <header className="sky-header">
      <nav aria-label="网站导航">
        <Link to="/" className="sky-brand" aria-label="征 Confur 首页">
          <img src="/whale.svg" alt="" width="42" height="37" />
          <strong>征</strong><span>CONFUR</span>
        </Link>
        <div className="sky-links">
          {!landing && <Link to="/" className="sky-link"><SkyIcon name="home" />首页</Link>}
          {!hall && !landing && user && <Link to="/hall" className="sky-link"><SkyIcon name="grid" />功能大厅</Link>}
          {hall && admin && <Link className="sky-link" to={admin.to}><SkyIcon name="admin" />{admin.title}</Link>}
          {user ? <Account user={user} logout={logout} /> : !login && <Link className="sky-link sky-login-link" to="/login">登录</Link>}
        </div>
      </nav>
    </header>
  )
}
