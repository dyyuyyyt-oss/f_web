import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './ops.css'

export default function NeuralHomePage() {
  const nav = useNavigate()
  const { user, logout } = useAuth()
  const [entry, setEntry] = useState('/haloflux/lab.html')

  useEffect(() => {
    const pick = () => {
      const touch = matchMedia('(pointer: coarse)').matches || innerWidth < 820
      setEntry(touch ? '/haloflux/mobile.html' : '/haloflux/lab.html')
    }
    pick()
    addEventListener('resize', pick)
    return () => removeEventListener('resize', pick)
  }, [])

  return (
    <div className="ops-root">
      <iframe className="ops-frame" src={entry} title="HALOFLUX" aria-hidden="true" tabIndex={-1} scrolling="no" />

      <div className="ops-veil" />

      <div className="ops-account">
        {user ? (
          <>
            <span className="ops-user">{user.username}</span>
            <button type="button" className="ops-link" onClick={logout}>退出登录</button>
          </>
        ) : (
          <button type="button" className="ops-link" onClick={() => nav('/login')}>登录</button>
        )}
      </div>

      <nav className="ops-rail" aria-label="网站导航">
        <Link className="ops-btn" to="/hall">
          <span className="ops-bl">进入功能大厅</span>
          <span className="ops-bd">需登录</span>
        </Link>
        <Link className="ops-btn" to="/downloads">
          <span className="ops-bl">整合包下载</span>
          <span className="ops-bd">免登录</span>
        </Link>
      </nav>

      <div className="ops-credit">
        visual · HALOFLUX by Ryder191（非商业授权） · <a href="https://github.com/Ryder191/haloflux" target="_blank" rel="noreferrer">来源</a>
      </div>
    </div>
  )
}
