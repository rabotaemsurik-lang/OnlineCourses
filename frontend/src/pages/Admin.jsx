import { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, BookOpen, Trash2, Edit, Save, X, Settings } from 'lucide-react';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState({ php: [], laravel: [], symfony: [] });
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'topics'
  
  const [editingTopic, setEditingTopic] = useState(null);
  const [form, setForm] = useState({ id: '', title: '', theory_content: '', code_example: '' });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, topicsRes] = await Promise.all([
        axios.get('/api/admin/users'),
        axios.get('/api/topics')
      ]);
      setUsers(usersRes.data.users || []);
      setBranches(topicsRes.data.branches || { php: [], laravel: [], symfony: [] });
    } catch (err) {
      console.error(err);
      alert('Помилка завантаження даних адмін-панелі');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id, username) => {
    if (!window.confirm(`Ви впевнені, що хочете видалити користувача ${username}?`)) return;

    try {
      await axios.delete(`/api/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      alert('Користувача успішно видалено');
    } catch (err) {
      alert('Помилка при видаленні користувача');
    }
  };

  const handleEditClick = (topic) => {
    setEditingTopic(topic);
    setForm({
      id: topic.id,
      title: topic.title,
      theory_content: topic.theory_content || '',
      code_example: topic.code_example || ''
    });
  };

  const handleSaveTopic = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.post('/api/admin/topics/update', {
        id: form.id,
        theory_content: form.theory_content,
        code_example: form.code_example
      });

      alert('Тему та лекційний файл успішно оновлено!');
      setEditingTopic(null);
      fetchData(); // Reload list
    } catch (err) {
      alert('Помилка при оновленні теми');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-main">Завантаження панелі керування...</div>;

  const allTopics = [
    ...branches.php.map(t => ({ ...t, category: 'PHP' })),
    ...branches.laravel.map(t => ({ ...t, category: 'Laravel' })),
    ...branches.symfony.map(t => ({ ...t, category: 'Symfony' }))
  ];

  return (
    <div className="animate-fade-in">
      <div className="flex-between mb-8">
        <div>
          <h1>Панель адміністратора (CMS)</h1>
          <p>Керування користувачами, темами та файлами лекцій</p>
        </div>
        <div className="badge badge-pro" style={{ fontSize: '1rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Settings size={18} /> Admin Mode
        </div>
      </div>

      {/* Перемикач вкладок */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => { setActiveTab('users'); setEditingTopic(null); }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <Users size={18} /> Користувачі ({users.length})
        </button>
        <button 
          className={`btn ${activeTab === 'topics' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => { setActiveTab('topics'); setEditingTopic(null); }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <BookOpen size={18} /> Курси та конспекти ({allTopics.length})
        </button>
      </div>

      {/* РЕДАГУВАННЯ ТЕМИ (CMS CRUD) */}
      {editingTopic ? (
        <div className="glass-card mb-8">
          <div className="flex-between mb-6" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
            <h2 style={{ margin: 0 }}>Редагування теми: {form.title}</h2>
            <button className="btn btn-outline" onClick={() => setEditingTopic(null)}>
              <X size={16} /> Скасувати
            </button>
          </div>

          <form onSubmit={handleSaveTopic} style={{ display: 'grid', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Конспект лекції (Зберігається в БД + у файлі .txt):</label>
              <textarea 
                rows={12}
                value={form.theory_content}
                onChange={e => setForm(prev => ({ ...prev, theory_content: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '1rem',
                  background: 'rgba(0,0,0,0.3)',
                  border: '1px solid var(--border)',
                  borderRadius: '0.5rem',
                  color: 'var(--text-main)',
                  fontFamily: 'inherit',
                  lineHeight: '1.6'
                }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Приклад коду:</label>
              <textarea 
                rows={6}
                value={form.code_example}
                onChange={e => setForm(prev => ({ ...prev, code_example: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '1rem',
                  background: '#1e1e1e',
                  border: '1px solid var(--border)',
                  borderRadius: '0.5rem',
                  color: '#88da88',
                  fontFamily: 'monospace'
                }}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start', display: 'flex', alignItems: 'center', gap: '0.5rem' }} disabled={saving}>
              <Save size={18} /> {saving ? 'Збереження...' : 'Зберегти зміни'}
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* ТАБЛИЦЯ КОРИСТУВАЧІВ */}
          {activeTab === 'users' && (
            <div className="glass-card" style={{ padding: 0, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
                    <th style={{ padding: '1rem 1.5rem' }}>ID</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Ім'я користувача</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Роль</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Тарифний план</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Дії</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '1rem 1.5rem' }}>{u.id}</td>
                      <td style={{ padding: '1rem 1.5rem', fontWeight: 'bold' }}>{u.username}</td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <span className={`badge ${u.role === 'admin' ? 'badge-pro' : 'badge-free'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        {u.is_pro ? (
                          <span style={{ color: '#fbbf24', fontWeight: 'bold' }}>★ PRO</span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>Безкоштовний</span>
                        )}
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <button 
                          className="btn btn-outline" 
                          onClick={() => handleDeleteUser(u.id, u.username)}
                          style={{ padding: '0.4rem 0.8rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                        >
                          <Trash2 size={16} /> Видалити
                        </button>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Користувачі відсутні</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* СПИСОК КУРСІВ ТА КОНСПЕКТІВ */}
          {activeTab === 'topics' && (
            <div className="glass-card" style={{ padding: 0, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
                    <th style={{ padding: '1rem 1.5rem' }}>Курс</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Тема</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Доступ</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Дії</th>
                  </tr>
                </thead>
                <tbody>
                  {allTopics.map(t => (
                    <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '1rem 1.5rem', color: 'var(--primary)', fontWeight: 'bold' }}>{t.category}</td>
                      <td style={{ padding: '1rem 1.5rem' }}>{t.title}</td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        {t.is_pro ? (
                          <span className="badge badge-pro">PRO</span>
                        ) : (
                          <span className="badge badge-free">FREE</span>
                        )}
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <button 
                          className="btn btn-outline" 
                          onClick={() => handleEditClick(t)}
                          style={{ padding: '0.4rem 0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                        >
                          <Edit size={16} /> Редагувати
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
