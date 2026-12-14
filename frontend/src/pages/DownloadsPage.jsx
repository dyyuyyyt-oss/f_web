import { useState } from 'react'
import { Link } from 'react-router-dom'
import './downloads.css'

const installPath = String.raw`C:\Users\Administrator\Desktop\.minecraft\versions`

const packs = [
  {
    name: '末日防线·陨石寄生',
    version: 'Minecraft 1.12.2 · Forge',
    description: '陨石坠落、寄生体进化与 HBM 核科技，含等价交换和自动炮台。',
    file: 'meteor-parasites-mc1.12.2-forge.mrpack',
    filename: '末日防线-陨石寄生-MC1.12.2-Forge.mrpack',
  },
  {
    name: '末日防线·惊变100天',
    version: 'Minecraft 1.21.1 · NeoForge',
    description: '加速僵尸进化，加入寄生感染、核科技、等价交换和自动炮台。',
    file: 'zombie-100-days-mc1.21.1-neoforge.mrpack',
    filename: '末日防线-惊变100天-MC1.21.1-NeoForge.mrpack',
    basedOnXPlus: true,
  },
  {
    name: '末日防线·惊变100天（寄生大本营版）',
    version: 'Minecraft 1.21.1 · NeoForge · v1.1.0',
    description: '附带「寄生大本营」生存存档。出生点约 913 格外有 12 座寄生召唤柱、精英守卫和巢心。导入后从单人游戏打开同名存档。',
    file: 'zombie-100-days-stronghold-mc1.21.1-neoforge.mrpack',
    filename: '末日防线-惊变100天-寄生大本营版-MC1.21.1-NeoForge.mrpack',
    basedOnXPlus: true,
  },
]

export default function DownloadsPage() {
  const [copyStatus, setCopyStatus] = useState('')

  async function copyPath() {
    try {
      await navigator.clipboard.writeText(installPath)
      setCopyStatus('已复制路径')
    } catch {
      setCopyStatus('请选中上方路径手动复制')
    }
  }

  return (
    <main className="downloads-page">
      <div className="downloads-content">
        <Link to="/" className="downloads-back">← 返回首页</Link>
        <h1>整合包下载</h1>
        <p className="downloads-intro">选择 Minecraft 版本。所有整合包均可直接下载，无需登录。</p>

        <div className="downloads-grid">
          {packs.map((pack) => (
            <article className="downloads-card" key={pack.file}>
              <p className="downloads-version">{pack.version}</p>
              <h2>{pack.name}</h2>
              <p>{pack.description}</p>
              {pack.basedOnXPlus && (
                <p className="downloads-credit">
                  This Modpack is modified from the XPlus 2.0 Base Modpack.
                  {' '}
                  <a href="https://modrinth.com/modpack/xplus-periotable-modpack-neoforge" target="_blank" rel="noreferrer">原项目</a>
                </p>
              )}
              <a className="downloads-button" href={`/downloads/${pack.file}`} download={pack.filename}>
                下载 .mrpack<span className="sr-only">（{pack.name}）</span>
              </a>
            </article>
          ))}
        </div>

        <details className="downloads-help">
          <summary>PCL 安装方法和文件夹位置</summary>
          <div className="downloads-help-content">
            <p>下载 .mrpack 后，在 PCL 的「版本选择」中点击「导入整合包」，选择下载的文件。导入时会联网下载模组。</p>
            <p>如果你已有解压好的完整版本文件夹，把整个文件夹放进下面的位置。</p>
            <div className="downloads-path">
              <code>{installPath}</code>
              <button className="downloads-button" type="button" onClick={copyPath}>复制路径</button>
            </div>
            <p className="downloads-copy-status" role="status">{copyStatus}</p>
          </div>
        </details>
      </div>
    </main>
  )
}
