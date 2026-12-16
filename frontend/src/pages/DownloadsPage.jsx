import { useState } from 'react'
import { Link } from 'react-router-dom'
import './downloads.css'

const installPath = String.raw`C:\Users\Administrator\Desktop\.minecraft\versions`
const releaseBase = 'https://github.com/dyyuyyyt-oss/f_web/releases/download/modpack-v2.2.4/'

function fileHref(item) {
  return item.external ? `${releaseBase}${item.file}` : `/downloads/${item.file}`
}

const packs = [
  {
    name: '末日防线·终章祂们来了',
    version: 'Minecraft 1.12.2 · Forge 14.23.5.2864 · v2.2.4',
    description: 'Duskfall 2.2.4 终章内容，23 个模组全部内置，附带零进度存档「终章·祂们来了」。请用 PCL 联网导入，选择 64 位 Java 8。无需另装模组，进入单人游戏打开同名存档即可。',
    file: 'Duskfall-2.2.4-MC1.12.2-Forge.mrpack',
    filename: '末日防线-终章祂们来了-v2.2.4-MC1.12.2-Forge.mrpack',
    external: true,
  },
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

const clients = [
  {
    name: 'Aurora 极光 · Aurora Slim',
    version: 'Windows x64 · 6.0.7+139 · 干净版',
    description: '只包含安装目录程序文件（主程序、box.exe、engine.exe 均通过 Windows 签名验证），不含账号、用户配置、缓存和日志。首次使用需在软件内自行登录并连接节点。',
    file: 'Aurora-Slim-6.0.7%2B139-clean-win64.zip',
    filename: 'Aurora极光-Slim-6.0.7+139-干净版-win64.zip',
    external: true,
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
        <h1>下载</h1>
        <p className="downloads-intro">展开分类选择文件，无需登录。</p>

        <details className="downloads-help">
          <summary>整合包下载（{packs.length}）</summary>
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
                <a className="downloads-button" href={fileHref(pack)} download={pack.filename}>
                  下载 .mrpack<span className="sr-only">（{pack.name}）</span>
                </a>
              </article>
            ))}
          </div>
        </details>

        <details className="downloads-help">
          <summary>客户端下载（{clients.length}）</summary>
          <div className="downloads-grid">
            {clients.map((client) => (
              <article className="downloads-card" key={client.file}>
                <p className="downloads-version">{client.version}</p>
                <h2>{client.name}</h2>
                <p>{client.description}</p>
                <a className="downloads-button" href={fileHref(client)} download={client.filename}>
                  下载 .zip<span className="sr-only">（{client.name}）</span>
                </a>
              </article>
            ))}
          </div>
        </details>

        <details className="downloads-help">
          <summary>PCL 安装方法和文件夹位置</summary>
          <div className="downloads-help-content">
            <p>下载 .mrpack 后，在 PCL 的「版本选择」中点击「导入整合包」，选择下载的文件。导入时会联网下载 Forge 等运行库；「终章祂们来了」已内置全部模组和存档，导入后即可直接进入。</p>
            <p>如果你已有解压好的完整版本文件夹，把整个文件夹放进下面的位置。</p>
            <div className="downloads-path">
              <code>{installPath}</code>
              <button className="downloads-button" type="button" onClick={copyPath}>复制路径</button>
            </div>
            <p className="downloads-copy-status" role="status">{copyStatus}</p>
          </div>
        </details>

        <details className="downloads-help">
          <summary>Aurora Slim 安装方法和使用提示</summary>
          <div className="downloads-help-content">
            <p>把压缩包解压到 C:\Program Files\（包内已含 Aurora 文件夹和 3 个 VC++ 运行库 DLL），然后运行 Aurora\Aurora Slim\aurora_slim.exe。</p>
            <p>干净版不含任何账号、用户配置、缓存和日志，首次打开需要在软件内自行登录 Aurora 账号并选择节点。</p>
            <p>需要 Windows 10/11 x64 和 WebView2 Runtime（Windows 11 通常已自带）。</p>
          </div>
        </details>
      </div>
    </main>
  )
}
