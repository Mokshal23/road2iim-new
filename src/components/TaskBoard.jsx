import { useState } from 'react';
import { useTasks, addTask, toggleTask, removeTask } from '../hooks/useTasks';
import { SECTION_LIST } from '../constants';
import { formatPretty, todayStr } from '../utils/dates';

const PRIORITIES = ['High', 'Medium', 'Low'];
const PRI_COLOR = { High: 'var(--danger)', Medium: 'var(--amber)', Low: 'var(--teal)' };

export default function TaskBoard({ canAdd = false }) {
  const { tasks } = useTasks();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ text: '', section: 'General', priority: 'Medium', dueDate: '', notes: '' });
  const [saving, setSaving] = useState(false);
  const [showDone, setShowDone] = useState(false);

  const pending = tasks.filter(t => !t.done);
  const done = tasks.filter(t => t.done);

  function patchForm(patch) { setForm(f => ({ ...f, ...patch })); }

  async function handleAdd(e) {
    e.preventDefault();
    if (!form.text.trim()) return;
    setSaving(true);
    await addTask({ ...form, text: form.text.trim() });
    setForm({ text: '', section: 'General', priority: 'Medium', dueDate: '', notes: '' });
    setShowForm(false);
    setSaving(false);
  }

  return (
    <div className="card">
      <div className="card__head">
        <h3>📋 Mentor task board</h3>
        {canAdd && (
          <button className="btn btn--ghost btn--sm" onClick={() => setShowForm(v => !v)}>
            {showForm ? 'Cancel' : '+ Assign task'}
          </button>
        )}
      </div>

      {canAdd && showForm && (
        <form className="task-form" onSubmit={handleAdd}>
          <label className="task-form__main-label">
            Task description
            <input
              value={form.text}
              placeholder="e.g. Do 3 DILR arrangement sets this week"
              onChange={e => patchForm({ text: e.target.value })}
              required
            />
          </label>
          <div className="task-form__grid">
            <label>
              Section
              <select value={form.section} onChange={e => patchForm({ section: e.target.value })}>
                <option value="General">General</option>
                {SECTION_LIST.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </label>
            <label>
              Priority
              <select value={form.priority} onChange={e => patchForm({ priority: e.target.value })}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label>
              Due date <span className="optional">(optional)</span>
              <input type="date" min={todayStr()} value={form.dueDate} onChange={e => patchForm({ dueDate: e.target.value })} />
            </label>
            <label>
              Notes <span className="optional">(optional)</span>
              <input value={form.notes} placeholder="Extra context…" onChange={e => patchForm({ notes: e.target.value })} />
            </label>
          </div>
          <button type="submit" className="btn btn--primary btn--sm" disabled={saving}>
            {saving ? 'Adding…' : 'Assign task'}
          </button>
        </form>
      )}

      {pending.length === 0 ? (
        <p className="empty">{canAdd ? 'No tasks assigned yet.' : 'No pending tasks — all clear! ✓'}</p>
      ) : (
        <div className="task-list">
          {pending.map(t => (
            <TaskItem key={t.id} task={t} canRemove={canAdd} />
          ))}
        </div>
      )}

      {done.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <button
            className="btn btn--ghost btn--sm"
            onClick={() => setShowDone(v => !v)}
          >
            {showDone ? '▲' : '▼'} {done.length} completed
          </button>
          {showDone && (
            <div className="task-list task-list--done">
              {done.map(t => <TaskItem key={t.id} task={t} isDone canRemove={canAdd} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TaskItem({ task, isDone, canRemove }) {
  const overdue = !isDone && task.dueDate && task.dueDate < todayStr();

  return (
    <div className={`task-item ${isDone ? 'task-item--done' : ''} ${overdue ? 'task-item--overdue' : ''}`}>
      <button
        className={`task-check ${isDone ? 'task-check--done' : ''}`}
        onClick={() => toggleTask(task.id, !isDone)}
        title={isDone ? 'Mark as pending' : 'Mark as done'}
      >
        {isDone ? '✓' : ''}
      </button>
      <div className="task-item__body">
        <div className="task-item__text">{task.text}</div>
        <div className="task-item__meta">
          {task.section !== 'General' && (
            <span className="task-badge">{task.section}</span>
          )}
          <span className="task-badge" style={{ color: PRI_COLOR[task.priority], borderColor: PRI_COLOR[task.priority] }}>
            {task.priority}
          </span>
          {task.dueDate && (
            <span className={`task-badge ${overdue ? 'task-badge--overdue' : ''}`}>
              {overdue ? '⚠ ' : ''}Due {formatPretty(task.dueDate)}
            </span>
          )}
          {isDone && task.completedAt && (
            <span className="task-badge task-badge--done">Completed</span>
          )}
        </div>
        {task.notes && <div className="task-notes">{task.notes}</div>}
      </div>
      {canRemove && (
        <button className="icon-btn" onClick={() => removeTask(task.id)} aria-label="Remove task">✕</button>
      )}
    </div>
  );
}
