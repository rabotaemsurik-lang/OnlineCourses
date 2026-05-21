import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  Users, BookOpen, Trash2, Edit, Save, X, Settings,
  Plus, Key, BarChart2
} from 'lucide-react';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const BRANCH_LABELS = { php: 'PHP', laravel: 'Laravel', symfony: 'Symfony' };

function ScoreBadge({ score }) {
  const ok = score >= 60;
  return (
    <span style={{
      display: 'inline-block', padding: '0.15rem 0.5rem', borderRadius: '0.3rem', fontSize: '0.8rem',
      fontWeight: 'bold', background: ok ? 'rgba(46,204,113,0.15)' : 'rgba(231,76,60,0.12)',
      color: ok ? 'var(--success)' : score > 0 ? 'var(--danger)' : 'var(--text-muted)',
      border: `1px solid ${ok ? 'rgba(46,204,113,0.3)' : score > 0 ? 'rgba(231,76,60,0.3)' : 'var(--border)'}`
    }}>
      {score > 0 ? `${score}%` : '—'}
    </span>
  );
}

// ─── Modal ───────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="flex-between mb-6" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{title}</h2>
          <button className="btn btn-outline" style={{ padding: '0.3rem 0.6rem' }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── User Stats Panel ─────────────────────────────────────────────────────────
function UserStatsPanel({ userId, username, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/api/admin/users/${userId}/stats`)
      .then(r => setData(r.data))
      .catch(() => alert('Помилка завантаження статистики'))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return (
    <Modal title={`Статистика: ${username}`} onClose={onClose}>
      <p className="text-center text-muted">Завантаження...</p>
    </Modal>
  );

  const { stats } = data;
  const branches = ['php', 'laravel', 'symfony'];

  return (
    <Modal title={`📊 Статистика: ${username}`} onClose={onClose}>
      {branches.map(branch => {
        const topics = stats[branch] || [];
        if (topics.length === 0) return null;
        return (
          <div key={branch} style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ color: 'var(--primary)', fontSize: '1rem', marginBottom: '0.75rem' }}>
              {BRANCH_LABELS[branch]}
            </h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.4rem 0.5rem', textAlign: 'left' }}>Тема</th>
                  <th style={{ padding: '0.4rem 0.5rem', textAlign: 'center' }}>Теорія</th>
                  <th style={{ padding: '0.4rem 0.5rem', textAlign: 'center' }}>Практика</th>
                  <th style={{ padding: '0.4rem 0.5rem', textAlign: 'center' }}>Спроб</th>
                </tr>
              </thead>
              <tbody>
                {topics.map(t => (
                  <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '0.5rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</td>
                    <td style={{ padding: '0.5rem', textAlign: 'center' }}><ScoreBadge score={t.theory_score} /></td>
                    <td style={{ padding: '0.5rem', textAlign: 'center' }}><ScoreBadge score={t.practice_score} /></td>
                    <td style={{ padding: '0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>{t.attempts_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </Modal>
  );
}

// ─── Topic Form (Create / Edit) ────────────────────────────────────────────────
function TopicForm({ topic, onSave, onClose }) {
  const isNew = !topic;
  const [form, setForm] = useState({
    id: topic?.id || '',
    title: topic?.title || '',
    branch: topic?.branch || 'php',
    is_pro: topic?.is_pro || false,
    theory_content: '',
    code_example: '',
  });
  const [saving, setSaving] = useState(false);
  const [loadingContent, setLoadingContent] = useState(!isNew);

  // When editing, fetch full topic data (list API only returns title/branch/is_pro)
  useEffect(() => {
    if (!isNew && topic?.id) {
      axios.get(`/api/topics/${topic.id}`)
        .then(r => {
          const t = r.data.topic;
          setForm(prev => ({
            ...prev,
            theory_content: t.theory_content || '',
            code_example: t.code_example || '',
          }));
        })
        .catch(() => {})
        .finally(() => setLoadingContent(false));
    }
  }, [isNew, topic?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isNew) {
        await axios.post('/api/admin/topics', form);
      } else {
        await axios.post('/api/admin/topics/update', form);
      }
      onSave();
    } catch (err) {
      alert(err.response?.data?.error || 'Помилка збереження теми');
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '0.65rem 1rem',
    background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)',
    borderRadius: '0.5rem', color: 'var(--text-main)', fontFamily: 'inherit',
  };

  return (
    <Modal title={isNew ? '➕ Нова тема' : `✏️ Редагування: ${topic.title}`} onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Назва теми</label>
          <input style={inputStyle} value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Курс (гілка)</label>
            <select style={{ ...inputStyle }} value={form.branch} onChange={e => setForm(p => ({ ...p, branch: e.target.value }))}>
              <option value="php">PHP</option>
              <option value="laravel">Laravel</option>
              <option value="symfony">Symfony</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Статус доступу</label>
            <select style={{ ...inputStyle }} value={form.is_pro ? '1' : '0'} onChange={e => setForm(p => ({ ...p, is_pro: e.target.value === '1' }))}>
              <option value="0">🟢 FREE — Безкоштовно</option>
              <option value="1">⭐ PRO — Платний</option>
            </select>
          </div>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Конспект лекції</label>
          <textarea rows={8} style={{ ...inputStyle, lineHeight: '1.6', resize: 'vertical' }}
            value={form.theory_content}
            onChange={e => setForm(p => ({ ...p, theory_content: e.target.value }))}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Приклад коду</label>
          <textarea rows={5} style={{ ...inputStyle, background: '#1e1e1e', color: '#88da88', fontFamily: 'monospace', resize: 'vertical' }}
            value={form.code_example}
            onChange={e => setForm(p => ({ ...p, code_example: e.target.value }))}
          />
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>Скасувати</button>
          <button type="submit" className="btn btn-primary" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Save size={16} /> {saving ? 'Збереження...' : (isNew ? 'Створити' : 'Зберегти')}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ─── Create User Modal ─────────────────────────────────────────────────────────
function CreateUserModal({ onSave, onClose }) {
  const [form, setForm] = useState({ username: '', password: '', role: 'user', is_pro: false });
  const [saving, setSaving] = useState(false);

  const inputStyle = {
    width: '100%', padding: '0.65rem 1rem',
    background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)',
    borderRadius: '0.5rem', color: 'var(--text-main)', fontFamily: 'inherit',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.post('/api/admin/users', form);
      onSave();
    } catch (err) {
      alert(err.response?.data?.error || 'Помилка створення користувача');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="➕ Новий користувач" onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Ім'я користувача</label>
          <input style={inputStyle} value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} required />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Пароль</label>
          <input type="password" style={inputStyle} value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Роль</label>
            <select style={inputStyle} value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
              <option value="user">Студент</option>
              <option value="admin">Адмін</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Тариф</label>
            <select style={inputStyle} value={form.is_pro ? '1' : '0'} onChange={e => setForm(p => ({ ...p, is_pro: e.target.value === '1' }))}>
              <option value="0">FREE</option>
              <option value="1">⭐ PRO</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>Скасувати</button>
          <button type="submit" className="btn btn-primary" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={16} /> {saving ? 'Створення...' : 'Створити'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ─── Change Password Modal ─────────────────────────────────────────────────────
function ChangePasswordModal({ user, onClose }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);

  const inputStyle = {
    width: '100%', padding: '0.65rem 1rem',
    background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)',
    borderRadius: '0.5rem', color: 'var(--text-main)', fontFamily: 'inherit',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { alert('Паролі не співпадають!'); return; }
    if (password.length < 4) { alert('Мінімальна довжина паролю — 4 символи'); return; }
    setSaving(true);
    try {
      await axios.post(`/api/admin/users/${user.id}/password`, { password });
      alert(`Пароль для ${user.username} успішно змінено!`);
      onClose();
    } catch (err) {
      alert(err.response?.data?.error || 'Помилка зміни паролю');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={`🔑 Зміна паролю: ${user.username}`} onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Новий пароль</label>
          <input type="password" style={inputStyle} value={password} onChange={e => setPassword(e.target.value)} required />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Підтвердження паролю</label>
          <input type="password" style={inputStyle} value={confirm} onChange={e => setConfirm(e.target.value)} required />
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>Скасувати</button>
          <button type="submit" className="btn btn-primary" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Key size={16} /> {saving ? 'Збереження...' : 'Змінити пароль'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ─── Main Admin Page ──────────────────────────────────────────────────────────
export default function Admin() {
  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState({ php: [], laravel: [], symfony: [] });
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(true);

  const [news, setNews] = useState({ title: '', content: '' });
  const [newsDraft, setNewsDraft] = useState({ title: '', content: '' });
  const [newsLoading, setNewsLoading] = useState(true);

  // Modals state
  const [modal, setModal] = useState(null); // null | 'createUser' | 'editTopic' | 'createTopic' | 'password' | 'stats'
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);

  // Topic filter
  const [filterBranch, setFilterBranch] = useState('all');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [usersRes, topicsRes, newsRes] = await Promise.all([
        axios.get('/api/admin/users'),
        axios.get('/api/topics'),
        axios.get('/api/news')
      ]);
      setUsers(usersRes.data.users || []);
      setBranches(topicsRes.data.branches || { php: [], laravel: [], symfony: [] });
      setNews(newsRes.data.news || { title: '', content: '' });
      setNewsDraft(newsRes.data.news || { title: '', content: '' });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setNewsLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const closeModal = () => { setModal(null); setSelectedUser(null); setSelectedTopic(null); };

  const handleModalSave = () => { closeModal(); fetchData(); };

  // Delete user
  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Видалити користувача «${u.username}»?`)) return;
    try {
      await axios.delete(`/api/admin/users/${u.id}`);
      setUsers(prev => prev.filter(x => x.id !== u.id));
    } catch (err) { alert(err.response?.data?.error || 'Помилка видалення'); }
  };

  // Delete topic
  const handleDeleteTopic = async (t) => {
    if (!window.confirm(`Видалити тему «${t.title}»? Це також видалить усі тести та прогрес!`)) return;
    try {
      await axios.delete(`/api/admin/topics/${t.id}`);
      fetchData();
    } catch (err) { alert('Помилка видалення теми'); }
  };

  // Toggle Pro/Free topic inline
  const handleTogglePro = async (t) => {
    try {
      await axios.post('/api/admin/topics/update', { id: t.id, is_pro: !t.is_pro });
      fetchData();
    } catch (err) { alert('Помилка зміни статусу'); }
  };

  const handleSaveNews = async () => {
    try {
      await axios.post('/api/admin/news', {
        title: newsDraft.title,
        content: newsDraft.content,
      });
      await fetchData();
      alert('Новини збережено');
      setActiveTab('news');
    } catch (err) {
      alert(err.response?.data?.error || 'Помилка збереження новин');
    }
  };

  const allTopics = [
    ...branches.php.map(t => ({ ...t, branch: 'php', category: 'PHP' })),
    ...branches.laravel.map(t => ({ ...t, branch: 'laravel', category: 'Laravel' })),
    ...branches.symfony.map(t => ({ ...t, branch: 'symfony', category: 'Symfony' })),
  ];
  const visibleTopics = filterBranch === 'all' ? allTopics : allTopics.filter(t => t.branch === filterBranch);

  const th = { padding: '0.85rem 1.25rem', fontWeight: '600', fontSize: '0.85rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' };
  const td = { padding: '0.85rem 1.25rem', fontSize: '0.9rem' };

  if (loading) return <div className="p-8 text-center text-main">Завантаження панелі керування...</div>;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-8">
        <div>
          <h1>Панель адміністратора (CMS)</h1>
          <p>Керування користувачами, курсами та конспектами</p>
        </div>
        <div className="badge badge-pro" style={{ fontSize: '1rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Settings size={18} /> Admin Mode
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('users')}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Users size={18} /> Користувачі ({users.length})
        </button>
        <button className={`btn ${activeTab === 'topics' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('topics')}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BookOpen size={18} /> Курси та конспекти ({allTopics.length})
        </button>
        <button className={`btn ${activeTab === 'news' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('news')}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Settings size={18} /> Новини
        </button>
      </div>

      {/* ── USERS TAB ─────────────────────────────────────────────────────── */}
      {activeTab === 'users' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
            <button className="btn btn-primary" onClick={() => setModal('createUser')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={16} /> Новий користувач
            </button>
          </div>

          <div className="glass-card" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
                  <th style={th}>ID</th>
                  <th style={th}>Ім'я</th>
                  <th style={th}>Роль</th>
                  <th style={th}>Тариф</th>
                  <th style={th}>Дії</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}>
                    <td style={{ ...td, color: 'var(--text-muted)' }}>{u.id}</td>
                    <td style={{ ...td, fontWeight: 'bold' }}>
                      {u.username}
                      {u.role === 'admin' && <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: 'var(--primary)' }}>⚙ admin</span>}
                    </td>
                    <td style={td}>
                      <span className={`badge ${u.role === 'admin' ? 'badge-pro' : 'badge-free'}`}>{u.role}</span>
                    </td>
                    <td style={td}>
                      {u.is_pro
                        ? <span style={{ color: '#fbbf24', fontWeight: 'bold' }}>★ PRO</span>
                        : <span style={{ color: 'var(--text-muted)' }}>Free</span>}
                    </td>
                    <td style={{ ...td, display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {/* Stats */}
                      <button className="btn btn-outline" title="Статистика"
                        onClick={() => { setSelectedUser(u); setModal('stats'); }}
                        style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <BarChart2 size={14} /> Статистика
                      </button>
                      {/* Change password */}
                      <button className="btn btn-outline" title="Змінити пароль"
                        onClick={() => { setSelectedUser(u); setModal('password'); }}
                        style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Key size={14} /> Пароль
                      </button>
                      {/* Delete */}
                      {u.role !== 'admin' && (
                        <button className="btn btn-outline" title="Видалити"
                          onClick={() => handleDeleteUser(u)}
                          style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem', borderColor: 'var(--danger)', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Trash2 size={14} /> Видалити
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Користувачі відсутні</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ── TOPICS TAB ────────────────────────────────────────────────────── */}
      {activeTab === 'topics' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            {/* Filter */}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {['all', 'php', 'laravel', 'symfony'].map(b => (
                <button key={b}
                  className={`btn ${filterBranch === b ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setFilterBranch(b)}
                  style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}>
                  {b === 'all' ? 'Всі' : BRANCH_LABELS[b]}
                </button>
              ))}
            </div>
            {/* Add button */}
            <button className="btn btn-primary" onClick={() => setModal('createTopic')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={16} /> Нова тема
            </button>
          </div>

          <div className="glass-card" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
                  <th style={th}>Курс</th>
                  <th style={th}>Назва теми</th>
                  <th style={th}>Доступ</th>
                  <th style={th}>Дії</th>
                </tr>
              </thead>
              <tbody>
                {visibleTopics.map(t => (
                  <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}>
                    <td style={{ ...td, color: 'var(--primary)', fontWeight: 'bold' }}>{t.category}</td>
                    <td style={td}>{t.title}</td>
                    <td style={td}>
                      {/* Toggle Pro/Free inline */}
                      <button
                        onClick={() => handleTogglePro(t)}
                        title="Натисніть, щоб змінити статус"
                        style={{
                          cursor: 'pointer', border: 'none', background: 'none', padding: 0
                        }}>
                        <span className={`badge ${t.is_pro ? 'badge-pro' : 'badge-free'}`}
                          style={{ cursor: 'pointer' }}>
                          {t.is_pro ? '⭐ PRO' : '🟢 FREE'}
                        </span>
                      </button>
                    </td>
                    <td style={{ ...td, display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-outline"
                        onClick={() => { setSelectedTopic(t); setModal('editTopic'); }}
                        style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Edit size={14} /> Редагувати
                      </button>
                      <button className="btn btn-outline"
                        onClick={() => handleDeleteTopic(t)}
                        style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem', borderColor: 'var(--danger)', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Trash2 size={14} /> Видалити
                      </button>
                    </td>
                  </tr>
                ))}
                {visibleTopics.length === 0 && (
                  <tr><td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Теми відсутні</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'news' && (
        <>
          <div style={{ marginBottom: '1rem' }}>
            <h2>Новини PHP та фреймворків</h2>
            <p style={{ color: 'var(--text-muted)' }}>Тут можна змінити текст, який бачать усі користувачі на сторінці новин.</p>
          </div>

          <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Заголовок</label>
                <input
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)', color: 'var(--text-main)', fontFamily: 'inherit' }}
                  value={newsDraft.title}
                  onChange={e => setNewsDraft(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Текст новин</label>
                <textarea
                  rows={10}
                  style={{ width: '100%', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)', color: 'var(--text-main)', fontFamily: 'inherit', resize: 'vertical', lineHeight: '1.7' }}
                  value={newsDraft.content}
                  onChange={e => setNewsDraft(prev => ({ ...prev, content: e.target.value }))}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={handleSaveNews} disabled={newsLoading}>
                  Зберегти новини
                </button>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Попередній перегляд</h3>
            <h4 style={{ margin: '0 0 1rem', color: 'var(--primary)' }}>{news.title || 'Новини PHP та фреймворків'}</h4>
            <div style={{ whiteSpace: 'pre-line', color: 'var(--text-main)', lineHeight: '1.8' }}>{news.content || 'Тут буде оновлений текст новин.'}</div>
          </div>
        </>
      )}

      {/* ── MODALS ────────────────────────────────────────────────────────── */}
      {modal === 'createUser' && <CreateUserModal onSave={handleModalSave} onClose={closeModal} />}
      {modal === 'password' && selectedUser && <ChangePasswordModal user={selectedUser} onClose={closeModal} />}
      {modal === 'stats' && selectedUser && <UserStatsPanel userId={selectedUser.id} username={selectedUser.username} onClose={closeModal} />}
      {modal === 'createTopic' && <TopicForm topic={null} onSave={handleModalSave} onClose={closeModal} />}
      {modal === 'editTopic' && selectedTopic && <TopicForm topic={selectedTopic} onSave={handleModalSave} onClose={closeModal} />}
    </div>
  );
}
