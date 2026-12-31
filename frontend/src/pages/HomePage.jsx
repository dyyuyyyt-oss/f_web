import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { visibleFeatures } from '../config/features'
import SkyNav, { SkyIcon } from '../components/SkyNav'
import AdminHall from './AdminHall'
import './hall.css'

function LocalTime() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(timer)
  }, [])
  return (
    <time className="hall-date" dateTime={now.toISOString()}>
      <SkyIcon name="calendar" />
      {now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}
      <span>{now.toLocaleDateString('zh-CN', { weekday: 'long' })}</span>
      <i aria-hidden="true" /><SkyIcon name="clock" />
      {now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}
    </time>
  )
}

export default function HomePage() {
  const { user, sessionStatus } = useAuth()
  const admin = sessionStatus === 'verified' && user.role === 'admin'
  return <Hall key={admin ? 'admin' : 'user'} admin={admin} user={user} />
}

function Hall({ admin, user }) {
  const viewKey = admin ? 'confur.admin.view' : 'confur.hall.view'
  const features = visibleFeatures(user.role).filter(f => f.id !== 'admin')
  const [view, setView] = useState(() => {
    try { return localStorage.getItem(viewKey) === 'list' ? 'list' : 'grid' }
    catch { return 'grid' }
  })
  function switchView(next) {
    setView(next)
    try { localStorage.setItem(viewKey, next) } catch { /* 仅在当前页面生效 */ }
  }

  if (admin) {
    return (
      <AdminHall features={features} view={view} switchView={switchView}>
        <LocalTime />
      </AdminHall>
    )
  }

  return (
    <div className="sky-page hall">
      <SkyNav hall />
      <main className="hall-content">
        <div className="hall-welcome">
          <h1>欢迎回来，<bdi title={user.username}>{user.username}</bdi>
            <svg aria-hidden="true" viewBox="0 0 46 42" fill="currentColor">
              <path d="M17 5C19 18 21 20 33 22 21 24 19 26 17 39 15 26 13 24 1 22 13 20 15 18 17 5ZM35 0Q36 9 45 10 36 11 35 20 34 11 25 10 34 9 35 0Z"/>
            </svg>
          </h1>
          <LocalTime />
        </div>
        <section aria-labelledby="hall-title">
          <div className="hall-bar">
            <h2 id="hall-title">功能大厅</h2>
            <div className="hall-switch" role="group" aria-label="显示方式">
              {['grid', 'list'].map(mode => (
                <button key={mode} type="button" title={mode === 'grid' ? '卡片视图' : '列表视图'}
                  aria-label={mode === 'grid' ? '卡片视图' : '列表视图'}
                  aria-pressed={view === mode} onClick={() => switchView(mode)}>
                  <SkyIcon name={mode} size={17} />
                </button>
              ))}
            </div>
          </div>
          <div className={`hall-features hall-${view}`}>
            {features.map(({ id, title, desc, to }) => (
              <Link key={id} className={`hall-card hall-${id}`} to={to}>
                <img src={`/sky/${id}.webp`} alt="" />
                <div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
                <span className="hall-arrow"><SkyIcon name="arrow" size={18} /></span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
