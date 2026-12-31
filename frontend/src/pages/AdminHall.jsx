import { Link } from 'react-router-dom'
import SkyNav, { SkyIcon } from '../components/SkyNav'
import './orbit.css'

const glyphs = {
  aibox: 'M24 3 43 14v21L24 46 5 35V14L24 3Zm0 43V25L5 14m19 11 19-11m-29-5 19 11v9',
  chat: 'M6 6h29v24H16L6 39V6Zm29 10h8v27l-9-7H22v-6m-9-14h15m-15 6h9',
  tasks: 'M15 8H7v36h33V8h-8M16 5h15v9H16zM15 28l6 6 12-13',
  downloads: 'M24 4v26M13 20l11 11 11-11M6 29v12h36V29',
}

export default function AdminHall({ features, view, switchView, children }) {
  return (
    <div className="orbit orbit-hall">
      <SkyNav hall />
      <main className="orbit-wrap">
        <section className="orbit-hero">
          <p className="orbit-code">CONFUR &nbsp;/&nbsp; COMMAND</p>
          <h1>指挥中枢</h1>
          {children}
          <nav className="orbit-actions" aria-label="管理员快捷操作">
            <Link to="/admin"><SkyIcon name="admin" />账号管理<SkyIcon name="arrow" size={16} /></Link>
            <Link to="/admin#requests">注册审核<SkyIcon name="arrow" size={16} /></Link>
          </nav>
        </section>
        <section aria-labelledby="modules">
          <div className="orbit-bar">
            <h2 id="modules">功能模块</h2>
            <div className="orbit-rule" />
            <div className="orbit-toggle" role="group" aria-label="显示方式">
              {['grid', 'list'].map(mode => (
                <button key={mode} type="button" title={mode === 'grid' ? '卡片视图' : '列表视图'}
                  aria-pressed={mode === view} onClick={() => switchView(mode)}>
                  <SkyIcon name={mode} size={17} />
                </button>
              ))}
            </div>
          </div>
          <div className={`orbit-modules orbit-${view}`}>
            {features.map(({ id, title, desc, to }, i) => (
              <Link key={id} className="orbit-tile" to={to}>
                <span className="orbit-index">0{i + 1}</span>
                <svg className="orbit-glyph" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round">
                  <path d={glyphs[id]} />
                </svg>
                <div><h3>{title}</h3><p>{desc}</p></div>
                <SkyIcon name="arrow" />
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
