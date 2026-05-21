import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen } from 'lucide-react';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, register } = useAuth();
  
  const initialTab = searchParams.get('tab') === 'register' ? 'register' : 'login';
  const [tab, setTab] = useState(initialTab);
  
  useEffect(() => {
    setTab(searchParams.get('tab') === 'register' ? 'register' : 'login');
  }, [searchParams]);

  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (tab === 'login') {
        await login(formData.username, formData.password);
      } else {
        await register(formData.username, formData.password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Сталася помилка. Перевірте дані.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '400px' }}>
        <div className="text-center mb-8">
          <BookOpen size={48} className="text-primary mx-auto mb-4" />
          <h2>PHP Pro Mastery</h2>
          <p className="text-muted">Увійдіть, щоб продовжити навчання</p>
        </div>

        <div className="flex-between mb-6" style={{ background: 'rgba(0,0,0,0.2)', padding: '0.25rem', borderRadius: '0.5rem' }}>
          <button 
            className="btn" 
            style={{ flex: 1, background: tab === 'login' ? 'var(--primary)' : 'transparent', color: 'var(--text-main)' }}
            onClick={() => setTab('login')}
          >
            Вхід
          </button>
          <button 
            className="btn" 
            style={{ flex: 1, background: tab === 'register' ? 'var(--primary)' : 'transparent', color: 'var(--text-main)' }}
            onClick={() => setTab('register')}
          >
            Реєстрація
          </button>
        </div>

        {error && (
          <div className="mb-4" style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '0.5rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Ім'я користувача (Логін)</label>
            <input 
              type="text" 
              className="form-control" 
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Пароль</label>
            <input 
              type="password" 
              className="form-control" 
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Зачекайте...' : (tab === 'login' ? 'Увійти' : 'Створити акаунт')}
          </button>
        </form>
      </div>
    </div>
  );
}
