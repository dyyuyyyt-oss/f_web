import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getCharacters, deleteCharacter } from '../api/characters'
import { listGroups, getGroupConfig, deleteGroup } from '../api/groups'
import ChatInterface from '../components/ChatInterface'
import GroupChat from '../components/GroupChat'
import CreateCharacterModal from '../components/CreateCharacterModal'
import GroupFormModal from '../components/GroupFormModal'
import { Avatar } from '../components/ChatView'

// 后端没返回配置时的兜底（和后端默认值一致）
const DEFAULT_CONFIG = { min_members: 2, max_members: 3, max_speakers: 3 }

// 窄屏（<768px）：列表 ↔ 会话双视图；宽屏：左列表 + 右窗口
const NARROW_SCREEN_QUERY = '(max-width: 767px)'
const isNarrowScreen = () => typeof window !== 'undefined' && window.matchMedia?.(NARROW_SCREEN_QUERY).matches

// 群的「头像」：渐变底 + 群名首字（和 GroupChatView 里的 GroupBadge 视觉一致）
function GroupAvatar({ group, className = 'h-9 w-9 text-sm' }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-desk-banner font-bold text-white ring-1 ring-desk-divider ${className}`}>
      {group?.name?.slice(0, 1) || '群'}
    </span>
  )
}

// 微信式会话中心（/chat）：左侧单聊（角色）+ 群聊混排的会话列表，右侧复用
// ChatInterface（单聊）与 GroupChat（群聊）作为会话窗口。
// 切换会话用 key 重挂载，保证每个会话的流式状态、消息列表完全干净。
export default function ChatCenter() {
  const { logout } = useAuth()
  const [characters, setCharacters] = useState([])
  const [groups, setGroups] = useState([])
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  const [loaded, setLoaded] = useState(false)
  // 当前选中的会话 key：c{角色id} / g{群id}
  const [selectedKey, setSelectedKey] = useState(null)
  // 角色/群资料变化后递增，作为会话组件 key 的一部分强制重挂载刷新
  const [version, setVersion] = useState(0)
  // 弹窗状态：null 关闭；{ character: null } 新建角色；{ character } 编辑角色
  const [charModal, setCharModal] = useState(null)
  // { group: null } 新建群；{ group } 编辑群
  const [groupModal, setGroupModal] = useState(null)
  const [isNarrow, setIsNarrow] = useState(isNarrowScreen)
  // 窄屏当前视图：list（会话列表）/ chat（会话窗口）
  const [pane, setPane] = useState('list')

  // 首次加载：角色 + 群 + 群聊配置一起拉
  useEffect(() => {
    let cancelled = false
    Promise.all([getCharacters().catch(() => []), listGroups().catch(() => []), getGroupConfig().catch(() => DEFAULT_CONFIG)])
      .then(([chars, grps, cfg]) => {
        if (cancelled) return
        setCharacters(chars || [])
        setGroups(grps || [])
        setConfig(cfg)
        setLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // 嵌入的 GroupChat 里退出（解散）群后，它自己派发 confur:groups-changed，这里刷新群列表
  useEffect(() => {
    const onGroupsChanged = () => {
      listGroups()
        .then((data) => setGroups(data || []))
        .catch(() => {})
    }
    window.addEventListener('confur:groups-changed', onGroupsChanged)
    return () => window.removeEventListener('confur:groups-changed', onGroupsChanged)
  }, [])

  // 监听窄屏变化
  useEffect(() => {
    const mq = window.matchMedia(NARROW_SCREEN_QUERY)
    const onChange = (e) => setIsNarrow(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // 会话列表：单聊角色在前，群聊在后
  const conversations = [
    ...characters.map((c) => ({ key: `c${c.id}`, kind: 'character', title: c.name, data: c })),
    ...groups.map((g) => ({ key: `g${g.id}`, kind: 'group', title: g.name, data: g })),
  ]

  // 加载完成 / 列表变化后：选中的会话不存在了（被删）就自动选第一个
  useEffect(() => {
    if (!loaded) return
    if (selectedKey && conversations.some((c) => c.key === selectedKey)) return
    setSelectedKey(conversations[0]?.key ?? null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, selectedKey, conversations.length])

  const selected = conversations.find((c) => c.key === selectedKey) || null

  const handleSelect = (key) => {
    setSelectedKey(key)
    if (isNarrow) setPane('chat')
  }

  const handleCharacterSaved = async (saved) => {
    setCharModal(null)
    setVersion((v) => v + 1)
    const data = await getCharacters().catch(() => [])
    setCharacters(data || [])
    setSelectedKey(`c${saved.id}`)
    if (isNarrow) setPane('chat')
  }

  const handleDeleteCharacter = async (character) => {
    const ok = window.confirm(`确定删除角色「${character.name}」吗？该操作会同时删除该角色的所有聊天记录，且不可恢复。`)
    if (!ok) return
    try {
      await deleteCharacter(character.id)
      setVersion((v) => v + 1)
      const data = await getCharacters().catch(() => [])
      setCharacters(data || [])
    } catch (err) {
      window.alert(err.message || '删除角色失败，请重试')
    }
  }

  const handleGroupSaved = async (saved) => {
    setGroupModal(null)
    setVersion((v) => v + 1)
    const data = await listGroups().catch(() => [])
    setGroups(data || [])
    setSelectedKey(`g${saved.id}`)
    if (isNarrow) setPane('chat')
  }

  const handleDeleteGroup = async (group) => {
    const ok = window.confirm(`确定解散群「${group.name}」吗？群和聊天记录会一并删除，且不可恢复。`)
    if (!ok) return
    try {
      await deleteGroup(group.id)
      setVersion((v) => v + 1)
      const data = await listGroups().catch(() => [])
      setGroups(data || [])
    } catch (err) {
      window.alert(err.message || '解散群失败，请重试')
    }
  }

  // 右侧会话窗口：单聊复用 ChatInterface，群聊复用 GroupChat；key 保证切换时状态干净
  const renderConversation = () => {
    if (!loaded) {
      return (
        <div className="flex h-full items-center justify-center text-sm text-desk-text-faint">
          加载中…
        </div>
      )
    }
    if (!selected) {
      return (
        <div className="chat-intro flex h-full flex-col items-center justify-center gap-5 px-6 text-center">
          <img src="/sky/chat.webp" width="86" alt="" />
          <div>
            <h1 className="mb-2 text-2xl font-bold">对话中心</h1>
            <p className="text-sm text-blue-100">创建一个 AI 角色开始单聊，也可以邀请多个角色加入群聊。</p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setCharModal({ character: null })}
              className="h-10 rounded-btn bg-desk-green px-6 text-sm font-bold text-desk-on-green transition-colors hover:bg-desk-green-hover"
            >
              + 新建单聊
            </button>
            <button
              type="button"
              onClick={() => setGroupModal({ group: null })}
              className="h-10 rounded-btn bg-desk-control px-6 text-sm font-bold text-desk-text transition-colors hover:bg-desk-control-hover"
            >
              + 新建群聊
            </button>
          </div>
        </div>
      )
    }
    if (selected.kind === 'character') {
      return <ChatInterface key={`c-${selected.id}-${version}`} hideSidebar defaultCharacterId={selected.id} />
    }
    return <GroupChat key={`g-${selected.id}-${version}`} hideSidebar defaultGroupId={selected.id} />
  }

  return (
    <div className="chat-center flex h-dvh min-h-0 bg-desk-panel font-desk text-desk-text">
      {/* 左侧会话列表 */}
      <aside
        aria-label="会话列表"
        className={`${isNarrow ? (pane === 'list' ? 'flex' : 'hidden') : 'flex'} h-full w-full flex-col border-r border-desk-divider bg-desk-panel md:static md:w-72`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-desk-divider bg-desk-header px-4">
          <Link to="/hall" className="text-sm font-semibold text-desk-text-dim transition-colors hover:text-desk-text">
            ‹ 功能大厅
          </Link>
          <span className="text-sm font-bold text-white">对话中心</span>
          <button
            type="button"
            onClick={logout}
            className="rounded-btn px-2 py-1 text-[13px] font-semibold text-desk-accent transition-colors hover:bg-desk-control hover:text-desk-accent-hover"
          >
            退出
          </button>
        </div>

        <p className="px-4 pb-2 pt-4 text-xs font-semibold text-desk-text-faint">全部会话</p>
        <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-2">
          {!loaded && <li className="px-2 py-3 text-xs text-desk-text-faint">加载中…</li>}
          {loaded && conversations.length === 0 && (
            <li className="px-2 py-3 text-xs text-desk-text-faint">
              {isNarrow && <img className="mx-auto mb-5 mt-16" src="/sky/chat.webp" alt="" width="72" />}
              <p className={isNarrow ? 'text-center text-sm' : ''}>还没有会话，选择「新建单聊」创建角色。</p>
            </li>
          )}
          {conversations.map((c) => {
            const active = c.key === selectedKey
            return (
              <li key={c.key}>
                <button
                  type="button"
                  onClick={() => handleSelect(c.key)}
                  aria-current={active ? 'true' : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors ${active ? 'bg-desk-header' : 'hover:bg-desk-control'}`}
                >
                  {c.kind === 'character' ? <Avatar character={c.data} /> : <GroupAvatar group={c.data} />}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={`min-w-0 truncate text-sm font-semibold ${active ? 'text-white' : 'text-desk-text-dim'}`}>{c.title}</span>
                      <span className="shrink-0 rounded-full bg-desk-control px-1.5 py-px text-[10px] font-semibold text-desk-text-faint">
                        {c.kind === 'character' ? '单聊' : '群聊'}
                      </span>
                    </span>
                    {c.kind === 'group' && (
                      <span className="block truncate text-[11px] text-desk-text-faint">
                        {c.data.members.map((m) => m.name).join('、') || '没有成员'}
                      </span>
                    )}
                  </span>
                </button>
                {active && (
                  <div className="flex gap-1 px-2 pb-1 pt-1.5 pl-[56px]">
                    {c.kind === 'character' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setCharModal({ character: c.data })}
                          className="rounded-md px-2 py-1 text-xs text-desk-text-dim transition-colors hover:bg-desk-control hover:text-desk-text"
                        >
                          编辑
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCharacter(c.data)}
                          className="rounded-md px-2 py-1 text-xs text-desk-accent transition-colors hover:bg-desk-control hover:text-desk-accent-hover"
                        >
                          删除
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setGroupModal({ group: c.data })}
                          className="rounded-md px-2 py-1 text-xs text-desk-text-dim transition-colors hover:bg-desk-control hover:text-desk-text"
                        >
                          编辑成员
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteGroup(c.data)}
                          className="rounded-md px-2 py-1 text-xs text-desk-accent transition-colors hover:bg-desk-control hover:text-desk-accent-hover"
                        >
                          解散
                        </button>
                      </>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>

        <div className="shrink-0 space-y-3 border-t border-desk-divider p-3">
          <button
            type="button"
            onClick={() => setCharModal({ character: null })}
            className="h-10 w-full rounded-btn bg-desk-green text-sm font-bold text-desk-on-green transition-colors hover:bg-desk-green-hover"
          >
            + 新建单聊
          </button>
          <button
            type="button"
            onClick={() => setGroupModal({ group: null })}
            className="h-10 w-full rounded-btn bg-desk-control text-sm font-bold text-desk-text transition-colors hover:bg-desk-control-hover"
          >
            + 新建群聊
          </button>
        </div>
      </aside>

      {/* 右侧会话窗口 */}
      <section className={`${isNarrow ? (pane === 'chat' ? 'flex' : 'hidden') : 'flex'} h-full min-w-0 flex-1 flex-col bg-desk-panel`}>
        {isNarrow && pane === 'chat' && (
          <div className="flex h-9 shrink-0 items-center border-b border-desk-divider bg-desk-header px-3 md:hidden">
            <button
              type="button"
              onClick={() => setPane('list')}
              className="text-sm font-semibold text-desk-text-dim transition-colors hover:text-desk-text"
            >
              ‹ 返回会话列表
            </button>
          </div>
        )}
        <div className="min-h-0 flex-1">{renderConversation()}</div>
      </section>

      {/* 角色创建 / 编辑 */}
      {charModal && (
        <CreateCharacterModal character={charModal.character} onClose={() => setCharModal(null)} onSaved={handleCharacterSaved} />
      )}

      {/* 群创建 / 编辑 */}
      {groupModal && (
        <GroupFormModal group={groupModal.group} characters={characters} config={config} onClose={() => setGroupModal(null)} onSaved={handleGroupSaved} />
      )}
    </div>
  )
}
