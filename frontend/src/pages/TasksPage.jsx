import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { authFetch } from '../api/http'

const EMPTY_FORM = { title: '', notes: '', category: '', priority: 2, due_date: '' }
const FILTERS = [['open', '待完成'], ['today', '今天'], ['all', '全部'], ['completed', '已完成']]
const PRIORITIES = { 1: '普通', 2: '较高', 3: '优先' }

function localDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function dateLabel(value) {
  if (!value) return ''
  const date = new Date(`${value}T00:00:00`)
  return new Intl.DateTimeFormat('zh-CN', { month: 'short', day: 'numeric', weekday: 'short' }).format(date)
}

async function responseError(response, fallback) {
  const body = await response.json().catch(() => null)
  return body?.detail || fallback
}

export default function TasksPage() {
  const [tasks, setTasks] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [filter, setFilter] = useState('open')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const loadTasks = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await authFetch('/api/tasks')
      if (!response.ok) throw new Error(await responseError(response, '读取任务失败'))
      setTasks(await response.json())
    } catch (err) { setError(err.message || '暂时无法读取任务') }
    finally { setLoading(false) }
  }

  useEffect(() => { loadTasks() }, [])

  const today = localDateKey()
  const pending = tasks.filter((task) => !task.is_completed)
  const completed = tasks.length - pending.length
  const overdue = pending.filter((task) => task.due_date && task.due_date < today).length
  const visibleTasks = useMemo(() => tasks.filter((task) => {
    if (filter === 'open' && task.is_completed) return false
    if (filter === 'completed' && !task.is_completed) return false
    if (filter === 'today' && (task.is_completed || task.due_date !== today)) return false
    const text = `${task.title} ${task.notes} ${task.category}`.toLocaleLowerCase()
    return text.includes(query.trim().toLocaleLowerCase())
  }), [tasks, filter, query, today])

  const resetForm = () => { setForm(EMPTY_FORM); setEditingId(null); setError('') }
  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }))

  const saveTask = async (event) => {
    event.preventDefault()
    if (!form.title.trim() || saving) return
    setSaving(true)
    setError('')
    const payload = {
      ...form,
      title: form.title.trim(),
      category: form.category.trim(),
      priority: Number(form.priority),
      due_date: form.due_date || null,
    }
    try {
      const response = await authFetch(editingId ? `/api/tasks/${editingId}` : '/api/tasks', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) throw new Error(await responseError(response, '保存任务失败'))
      const saved = await response.json()
      setTasks((current) => editingId
        ? current.map((task) => task.id === saved.id ? saved : task)
        : [saved, ...current])
      resetForm()
    } catch (err) { setError(err.message || '保存失败，请重试') }
    finally { setSaving(false) }
  }

  const editTask = (task) => {
    setEditingId(task.id)
    setForm({
      title: task.title,
      notes: task.notes || '',
      category: task.category || '',
      priority: task.priority,
      due_date: task.due_date || '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleTask = async (task) => {
    try {
      const response = await authFetch(`/api/tasks/${task.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_completed: !task.is_completed }),
      })
      if (!response.ok) throw new Error(await responseError(response, '更新状态失败'))
      const updated = await response.json()
      setTasks((current) => current.map((item) => item.id === updated.id ? updated : item))
    } catch (err) { setError(err.message || '更新状态失败') }
  }

  const removeTask = async (task) => {
    if (!window.confirm(`删除任务“${task.title}”？`)) return
    try {
      const response = await authFetch(`/api/tasks/${task.id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error(await responseError(response, '删除任务失败'))
      setTasks((current) => current.filter((item) => item.id !== task.id))
      if (editingId === task.id) resetForm()
    } catch (err) { setError(err.message || '删除失败') }
  }

  return (
    <div className="min-h-dvh bg-desk-bg font-desk text-desk-text">
      <header className="flex h-14 items-center justify-between border-b border-desk-divider bg-desk-header px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-desk-green/15 text-lg">✓</span>
          <div><h1 className="text-sm font-bold text-white">任务清单</h1><p className="text-[11px] text-desk-text-faint">个人效率工具</p></div>
        </div>
        <Link to="/hall" className="rounded-btn px-3 py-1.5 text-sm font-semibold text-desk-text-dim transition-colors hover:bg-desk-control hover:text-desk-text">功能大厅</Link>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-9">
        <section className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-desk-green">MAKE SPACE FOR WHAT MATTERS</p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">把下一步写下来。</h2>
            <p className="mt-2 text-sm text-desk-text-dim">任务只对当前登录账号可见，按截止日期和优先级自动排列。</p></div>
          <div className="flex gap-5 rounded-2xl border border-desk-divider bg-desk-panel px-5 py-3">
            <div><b className="block text-xl text-white">{pending.length}</b><span className="text-[11px] text-desk-text-faint">待完成</span></div>
            <div><b className="block text-xl text-desk-green">{completed}</b><span className="text-[11px] text-desk-text-faint">已完成</span></div>
            <div><b className={`block text-xl ${overdue ? 'text-desk-accent' : 'text-desk-text-dim'}`}>{overdue}</b><span className="text-[11px] text-desk-text-faint">已逾期</span></div>
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-desk-divider bg-desk-panel p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-bold text-white">{editingId ? '编辑任务' : '添加任务'}</h3>
            {editingId && <button type="button" onClick={resetForm} className="text-xs text-desk-text-dim hover:text-desk-text">取消编辑</button>}
          </div>
          <form onSubmit={saveTask} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <label className="lg:col-span-3"><span className="mb-1 block text-xs text-desk-text-dim">任务名称</span>
              <input autoFocus={false} maxLength={160} required value={form.title} onChange={(event) => setField('title', event.target.value)} placeholder="例如：整理下周的学习计划" className="w-full rounded-xl border border-desk-divider bg-desk-control px-3 py-2.5 text-sm text-desk-text outline-none placeholder:text-desk-text-faint focus:border-desk-green" />
            </label>
            <label><span className="mb-1 block text-xs text-desk-text-dim">截止日期</span>
              <input type="date" value={form.due_date} onChange={(event) => setField('due_date', event.target.value)} className="w-full rounded-xl border border-desk-divider bg-desk-control px-3 py-2.5 text-sm text-desk-text outline-none focus:border-desk-green" />
            </label>
            <label><span className="mb-1 block text-xs text-desk-text-dim">优先级</span>
              <select value={form.priority} onChange={(event) => setField('priority', event.target.value)} className="w-full rounded-xl border border-desk-divider bg-desk-control px-3 py-2.5 text-sm text-desk-text outline-none focus:border-desk-green">
                <option value="3">优先</option><option value="2">较高</option><option value="1">普通</option>
              </select>
            </label>
            <label className="lg:col-span-2"><span className="mb-1 block text-xs text-desk-text-dim">分类</span>
              <input maxLength={40} value={form.category} onChange={(event) => setField('category', event.target.value)} placeholder="学习、生活、项目…" className="w-full rounded-xl border border-desk-divider bg-desk-control px-3 py-2.5 text-sm text-desk-text outline-none placeholder:text-desk-text-faint focus:border-desk-green" />
            </label>
            <label className="lg:col-span-4"><span className="mb-1 block text-xs text-desk-text-dim">备注（可选）</span>
              <input maxLength={5000} value={form.notes} onChange={(event) => setField('notes', event.target.value)} placeholder="补充细节或下一步提示" className="w-full rounded-xl border border-desk-divider bg-desk-control px-3 py-2.5 text-sm text-desk-text outline-none placeholder:text-desk-text-faint focus:border-desk-green" />
            </label>
            <button disabled={saving || !form.title.trim()} className="self-end rounded-xl bg-desk-green px-4 py-2.5 text-sm font-bold text-desk-on-green transition-colors hover:bg-desk-green-hover disabled:cursor-not-allowed disabled:opacity-50">
              {saving ? '保存中…' : editingId ? '保存修改' : '添加任务'}
            </button>
          </form>
          {error && <p role="alert" className="mt-3 rounded-xl border border-desk-accent/30 bg-desk-accent/10 px-3 py-2 text-sm text-desk-accent">{error}</p>}
        </section>

        <section>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="任务筛选">
              {FILTERS.map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={filter === key} onClick={() => setFilter(key)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${filter === key ? 'bg-desk-green text-desk-on-green' : 'bg-desk-control text-desk-text-dim hover:text-desk-text'}`}>{label}</button>)}
            </div>
            <input aria-label="搜索任务" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索任务…" className="w-full rounded-xl border border-desk-divider bg-desk-panel px-3 py-2 text-sm text-desk-text outline-none placeholder:text-desk-text-faint focus:border-desk-green sm:w-56" />
          </div>

          {loading ? <div className="rounded-2xl border border-desk-divider bg-desk-panel p-10 text-center text-sm text-desk-text-dim">正在读取任务…</div>
            : visibleTasks.length ? <ul className="space-y-2">{visibleTasks.map((task) => {
              const isOverdue = !task.is_completed && task.due_date && task.due_date < today
              return <li key={task.id} className={`group rounded-2xl border bg-desk-panel p-4 transition-colors ${task.is_completed ? 'border-desk-divider/60 opacity-70' : 'border-desk-divider hover:border-desk-green/40'}`}>
                <div className="flex items-start gap-3">
                  <button type="button" aria-label={task.is_completed ? `标记${task.title}为未完成` : `完成${task.title}`} onClick={() => toggleTask(task)}
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs transition-colors ${task.is_completed ? 'border-desk-green bg-desk-green text-desk-on-green' : 'border-desk-text-faint text-transparent hover:border-desk-green'}`}>✓</button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className={`font-semibold ${task.is_completed ? 'text-desk-text-faint line-through' : 'text-desk-text'}`}>{task.title}</h3>
                      {!task.is_completed && <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${task.priority === 3 ? 'bg-desk-accent/10 text-desk-accent' : task.priority === 2 ? 'bg-desk-green/10 text-desk-green' : 'bg-desk-control text-desk-text-faint'}`}>{PRIORITIES[task.priority]}</span>}
                      {task.category && <span className="rounded-full bg-desk-control px-2 py-0.5 text-[10px] text-desk-text-dim">{task.category}</span>}
                    </div>
                    {task.notes && <p className="mt-1 whitespace-pre-wrap break-words text-sm text-desk-text-dim">{task.notes}</p>}
                    {task.due_date && <p className={`mt-2 text-xs ${isOverdue ? 'font-semibold text-desk-accent' : 'text-desk-text-faint'}`}>{isOverdue ? '已逾期 · ' : '截止 · '}{dateLabel(task.due_date)}</p>}
                  </div>
                  <div className="flex shrink-0 gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                    <button type="button" aria-label={`编辑${task.title}`} onClick={() => editTask(task)} className="rounded-lg px-2 py-1 text-xs text-desk-text-dim hover:bg-desk-control hover:text-desk-text">编辑</button>
                    <button type="button" aria-label={`删除${task.title}`} onClick={() => removeTask(task)} className="rounded-lg px-2 py-1 text-xs text-desk-text-dim hover:bg-desk-accent/10 hover:text-desk-accent">删除</button>
                  </div>
                </div>
              </li>
            })}</ul>
              : <div className="rounded-2xl border border-dashed border-desk-divider bg-desk-panel/60 px-5 py-12 text-center">
                <div aria-hidden="true" className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-desk-green/10 text-2xl text-desk-green">✓</div>
                <h3 className="mt-3 font-semibold text-desk-text">{query ? '没有匹配的任务' : filter === 'today' ? '今天没有到期任务' : filter === 'completed' ? '还没有完成的任务' : '清单很清爽'}</h3>
                <p className="mt-1 text-sm text-desk-text-dim">{query ? '试试换个关键词。' : '从上方添加一项，给它安排一个清晰的下一步。'}</p>
              </div>}
        </section>
      </main>
    </div>
  )
}
