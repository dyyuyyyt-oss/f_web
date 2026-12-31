import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import SkyNav from '../components/SkyNav'
import './access.css'
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getPendingRequests,
  approveRequest,
  rejectRequest,
} from '../api/admin'

export default function AdminDashboard() {
  const { hash } = useLocation()
  const [query, setQuery] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)

  const [users, setUsers] = useState([])
  const [pendingRequests, setPendingRequests] = useState([])
  const [error, setError] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [editUsername, setEditUsername] = useState('')
  const [editPassword, setEditPassword] = useState('')

  const [newUsername, setNewUsername] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newRole, setNewRole] = useState('user')
  const [isCreating, setIsCreating] = useState(false)

  const loadData = async () => {
    try {
      const [usersData, requestsData] = await Promise.all([getUsers(), getPendingRequests()])
      setLoaded(true)
      setUsers(usersData)
      setPendingRequests(requestsData)
    } catch (err) {
      setError(err.message || '加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    setQuery('')
    setEditingId(null)
    setEditPassword('')
    setShowCreate(false)
    setNewUsername('')
    setNewPassword('')
    setNewRole('user')
  }, [hash])

  const toggleCreate = () => {
    cancelEdit()
    setNewUsername('')
    setNewPassword('')
    setNewRole('user')
    setShowCreate(!showCreate)
    setError('')
  }

  const startEdit = (u) => {
    setEditingId(u.id)
    setEditUsername(u.username)
    setEditPassword('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditUsername('')
    setEditPassword('')
  }

  const saveEdit = async (id) => {
    setError('')
    try {
      const payload = {}
      const original = users.find((u) => u.id === id)
      if (editUsername.trim() && editUsername.trim() !== original.username) {
        payload.username = editUsername.trim()
      }
      if (editPassword.trim()) {
        payload.password = editPassword.trim()
      }
      if (Object.keys(payload).length === 0) {
        cancelEdit()
        return
      }
      await updateUser(id, payload)
      cancelEdit()
      await loadData()
    } catch (err) {
      setError(err.message || '更新账号失败')
    }
  }

  const handleDelete = async (id) => {
    setError('')
    try {
      await deleteUser(id)
      await loadData()
    } catch (err) {
      setError(err.message || '删除账号失败')
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    if (!newUsername.trim() || !newPassword.trim()) {
      setError('用户名和密码为必填项')
      return
    }
    setIsCreating(true)
    try {
      await createUser({ username: newUsername.trim(), password: newPassword.trim(), role: newRole })
      setShowCreate(false)
      setQuery('')
      setNewUsername('')
      setNewPassword('')
      setNewRole('user')
      await loadData()
    } catch (err) {
      setError(err.message || '创建账号失败')
    } finally {
      setIsCreating(false)
    }
  }

  const handleApprove = async (id) => {
    setError('')
    try {
      await approveRequest(id)
      await loadData()
    } catch (err) {
      setError(err.message || '批准申请失败')
    }
  }

  const handleReject = async (id) => {
    setError('')
    try {
      await rejectRequest(id)
      await loadData()
    } catch (err) {
      setError(err.message || '拒绝申请失败')
    }
  }

  const requests = hash === '#requests'
  const rows = requests ? pendingRequests : users
  const filtered = rows.filter(row => row.username.toLowerCase().includes(query.trim().toLowerCase()))
  const count = list => loaded ? list.length : '—'

  return (
    <div className="orbit access">
      <SkyNav />
      <main className="orbit-wrap">
        <div className="access-title">
          <p className="orbit-code">CONFUR &nbsp;/&nbsp; ACCESS</p>
          <h1>账号管理</h1>
          <div className="access-stats">
            <span>账号总数 <b>{count(users)}</b></span>
            <span>管理员 <b>{count(users.filter(u => u.role === 'admin'))}</b></span>
            <span>待审核 <b>{count(pendingRequests)}</b></span>
          </div>
        </div>

        <section className="access-panel">
          <div className="access-toolbar">
            <nav aria-label="账号管理">
              <Link aria-current={!requests ? 'page' : undefined} to="/admin">账号列表</Link>
              <Link aria-current={requests ? 'page' : undefined} to="/admin#requests">注册审核</Link>
            </nav>
            <div className="access-tools">
              <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="搜索用户名" aria-label="搜索用户名" />
              {!requests && <button className="orbit-primary" type="button" aria-expanded={showCreate}
                onClick={toggleCreate}>
                {showCreate ? '取消新增' : '＋ 新增账号'}
              </button>}
            </div>
          </div>

          {error && <p role="alert" className="access-error">{error}</p>}
          {showCreate && !requests && (
            <form className="access-form" onSubmit={handleCreate}>
              <label>用户名<input required autoComplete="off" value={newUsername} onChange={e => setNewUsername(e.target.value)} /></label>
              <label>密码<input required autoComplete="new-password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} /></label>
              <label>角色<select value={newRole} onChange={e => setNewRole(e.target.value)}>
                <option value="user">普通用户</option>
                <option value="admin">管理员</option>
              </select></label>
              <button type="submit" className="orbit-primary" disabled={isCreating}>{isCreating ? '创建中…' : '确认创建'}</button>
            </form>
          )}

          <table className={requests ? 'access-requests' : ''}>
            <thead>
              <tr>
                <th>用户名</th>
                {!requests && <th>角色</th>}
                <th>{requests ? '提交时间' : '创建时间'}</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(row => (
                <tr key={row.id}>
                  {!requests && editingId === row.id ? (
                    <td colSpan={4} className="access-edit">
                      <form className="access-form" onSubmit={e => { e.preventDefault(); saveEdit(row.id) }}>
                        <label>用户名<input autoComplete="off" value={editUsername} onChange={e => setEditUsername(e.target.value)} /></label>
                        <label>新密码<input type="password" autoComplete="new-password" placeholder="不修改请留空" value={editPassword} onChange={e => setEditPassword(e.target.value)} /></label>
                        <button type="submit" className="orbit-primary">保存</button>
                        <button type="button" className="orbit-secondary" onClick={cancelEdit}>取消</button>
                      </form>
                    </td>
                  ) : (
                    <>
                      <td className="access-name"><bdi>{row.username}</bdi></td>
                      {!requests && <td><span className={row.role === 'admin' ? 'access-admin' : ''}>{row.role === 'admin' ? '管理员' : '普通用户'}</span></td>}
                      <td className="access-date">{new Date(row.created_at).toLocaleString('zh-CN', { hour12: false })}</td>
                      <td className="access-actions">
                        {requests ? (
                          <>
                            <button onClick={() => handleApprove(row.id)}>同意</button>
                            <button onClick={() => handleReject(row.id)}>拒绝</button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => { setShowCreate(false); startEdit(row) }}>编辑</button>
                            <button onClick={() => {
                              if (window.confirm(`确定删除账号「${row.username}」吗？相关聊天记录也会删除，操作无法撤销。`)) handleDelete(row.id)
                            }}>删除</button>
                          </>
                        )}
                      </td>
                    </>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td className="access-empty" colSpan={requests ? 3 : 4}>
                  {loading ? '正在读取…' : !loaded ? '无法读取数据' : query.trim() ? '没有匹配的用户名' : requests ? '暂无待审核申请' : '暂无账号'}
                </td></tr>
              )}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  )
}
