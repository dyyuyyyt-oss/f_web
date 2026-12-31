import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SkyNav, { SkyIcon } from '../components/SkyNav'
import './ops.css'

const motionQuery = '(pointer: coarse), (max-width: 819px)'
const backgroundKey = 'confur.home.background'

function HaloFlux() {
  const [mobile, setMobile] = useState(() => matchMedia(motionQuery).matches)
  useEffect(() => {
    const media = matchMedia(motionQuery)
    const update = e => setMobile(e.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return (
    <iframe className="ops-frame" src={mobile ? '/haloflux/mobile.html' : '/haloflux/lab.html'}
      title="HALOFLUX" aria-hidden="true" tabIndex={-1} scrolling="no" />
  )
}

export default function NeuralHomePage() {
  const [animated, setAnimated] = useState(() => {
    try { return localStorage.getItem(backgroundKey) === 'haloflux' }
    catch { return false }
  })
  function toggleBackground() {
    setAnimated(!animated)
    try { localStorage.setItem(backgroundKey, animated ? 'whale' : 'haloflux') }
    catch { /* 此设备不允许保存偏好 */ }
  }

  return (
    <div className={`sky-page ops-root${animated ? ' ops-motion' : ''}`}>
      <SkyNav landing />
      {animated && <HaloFlux />}
      <main className="ops-main">
        <h1>欢迎来到 <span>Confur</span></h1>
        <p>创建 AI 角色，开启一场对话，或记下今天的待办。</p>
        <nav className="ops-rail" aria-label="主要入口">
          <Link className="ops-btn" to="/hall">进入功能大厅<SkyIcon name="arrow" /></Link>
          <Link className="ops-btn" to="/downloads">资源下载<SkyIcon name="arrow" /></Link>
        </nav>
      </main>
      <footer className="ops-footer">
        {animated && <span>HALOFLUX by Ryder191（非商业授权） · <a href="https://github.com/Ryder191/haloflux" target="_blank" rel="noreferrer">来源</a></span>}
        <button type="button" onClick={toggleBackground} aria-pressed={animated}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <circle cx="8" cy="9" r="1.5" />
            <path d="m4 18 5-5 3 3 5-6 4 5" />
          </svg>
          {animated ? '切换星鲸背景' : '切换动态背景'}
        </button>
      </footer>
    </div>
  )
}
