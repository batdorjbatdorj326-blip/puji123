import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api, errorMessage } from '../api'
import { TASK_STATUSES, type Task, type TaskStatus } from '../styles/types'
import './dashboard.css'

const PAGE_SIZE = 10
const CLS: Record<TaskStatus, string> = {
  'To Do': 'todo', 'In Progress': 'progress', Complete: 'complete', Overdue: 'overdue',
}
const STAT_LABEL: Record<TaskStatus, string> = {
  'To Do': 'To Do', 'In Progress': 'In Progress', Complete: 'Completed', Overdue: 'Overdue',
}
const COLORS = ['#f59e0b', '#16a34a', '#334155', '#1d4ed8', '#dc2626', '#7c3aed', '#0891b2']
const colorFor = (s: string) => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length]

const fmtDate = (v: string) => {
  const d = new Date(v)
  return Number.isNaN(d.getTime())
    ? v
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function TaskBoard({ title, subtitle }: { title: string; subtitle?: string }) {
  const navigate = useNavigate()
  const [tasks, setTasks] = useState<Task[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<TaskStatus | 'all'>('all')
  const [priority, setPriority] = useState('all')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    let ignore = false
    api
      .listTasks()
      .then((data) => { if (!ignore) setTasks(data) })
      .catch((err) => { if (!ignore) setError(errorMessage(err)) })
    return () => { ignore = true }
  }, [])

  const counts = useMemo(() => {
    const c: Record<TaskStatus, number> = { 'To Do': 0, 'In Progress': 0, Complete: 0, Overdue: 0 }
    ;(tasks ?? []).forEach((x) => { c[x.status]++ })
    return c
  }, [tasks])

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (tasks ?? []).filter((x) => {
      if (status !== 'all' && x.status !== status) return false
      if (priority !== 'all' && x.priority !== priority) return false
      if (needle && !`${x.title} ${x.project}`.toLowerCase().includes(needle)) return false
      return true
    })
  }, [tasks, status, priority, q])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const pick = (s: TaskStatus | 'all') => { setStatus(s); setPage(1) }

  return (
    <div className="dash">
      <div className="dash-head">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="sub">{subtitle}</p>}
        </div>
        <Link to="/tasks/new" className="btn-primary">+ Create New Task</Link>
      </div>

      <div className="stats">
        {TASK_STATUSES.map((s) => (
          <button
            key={s}
            className={`stat ${CLS[s]} ${status === s ? 'on' : ''}`}
            onClick={() => pick(status === s ? 'all' : s)}
          >
            <span>{STAT_LABEL[s]}</span>
            <b>{counts[s]}</b>
          </button>
        ))}
      </div>

      <div className="filters">
        <select value={status} onChange={(e) => pick(e.target.value as TaskStatus | 'all')}>
          <option value="all">All Status</option>
          {TASK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1) }}>
          <option value="all">All Priority</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <input
          placeholder="Search task / project"
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1) }}
        />
      </div>

      {error && <div className="alert">{error}</div>}
      {!tasks && !error && <div className="empty">Achaalj baina...</div>}

      {tasks && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Task Title</th><th>Project</th><th>Due Date</th><th>Status</th><th>Priority</th></tr>
            </thead>
            <tbody>
              {rows.map((x) => (
                <tr key={x.id} onClick={() => navigate(`/tasks/${x.id}`)}>
                  <td className="title">{x.title}</td>
                  <td>
                    <span className="proj">
                      <i style={{ background: colorFor(x.project) }}>{x.project.charAt(0).toUpperCase()}</i>
                      {x.project}
                    </span>
                  </td>
                  <td>{fmtDate(x.dueDate)}</td>
                  <td><span className={`badge ${CLS[x.status]}`}>{x.status}</span></td>
                  <td><span className={`prio ${x.priority.toLowerCase()}`}>{x.priority}</span></td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={5} className="empty">Ilertsgui baina.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tasks && (
        <div className="pager">
          <div className="pages">
            <button disabled={current === 1} onClick={() => setPage(current - 1)}>‹</button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={p === current ? 'on' : ''} onClick={() => setPage(p)}>{p}</button>
            ))}
            <button disabled={current === pages} onClick={() => setPage(current + 1)}>›</button>
          </div>
          <span className="total">Total {filtered.length} tasks</span>
        </div>
      )}
    </div>
  )
}