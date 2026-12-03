import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './ops.css'

// 公开首页：不需要登录。只有一个入口按钮进入功能大厅，所有应用都在大厅里；
// 右上角显示登录 / 退出，不算应用入口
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

      <nav className="ops-rail" aria-label="功能导航">
        <button type="button" className="ops-btn" onClick={() => nav('/hall')}>
          <span className="ops-bl">进入功能大厅</span>
          <span className="ops-bd">全部应用</span>
        </button>
      </nav>

      <div className="ops-credit">
        visual · HALOFLUX by Ryder191（非商业授权） · <a href="https://github.com/Ryder191/haloflux" target="_blank" rel="noreferrer">来源</a>
      </div>
    </div>
  )
}
