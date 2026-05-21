import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, LayoutDashboard, LogOut, Star, Settings, Newspaper } from 'lucide-react';
import PaymentModal from './PaymentModal';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [showPayment, setShowPayment] = useState(false);

  return (
    <>
      <div className="sidebar">
        <div className="mb-8">
          <h2 className="text-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BookOpen size={28} />
            PHP Pro
          </h2>
          <div className="mt-4 flex-between">
            <p className="text-muted">Привіт, {user?.username}</p>
            {user?.is_pro ? (
              <span className="badge badge-pro">PRO</span>
            ) : (
              <span className="badge badge-free">FREE</span>
            )}
          </div>
        </div>

        <nav style={{ flex: 1 }}>
          <Link 
            to="/dashboard" 
            className={`sidebar-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
          >
            <LayoutDashboard size={20} />
            Дашборд
          </Link>
          <Link 
            to="/courses" 
            className={`sidebar-link ${location.pathname.startsWith('/courses') || location.pathname.startsWith('/topic') ? 'active' : ''}`}
          >
            <BookOpen size={20} />
            Курси
          </Link>
          <Link 
            to="/news" 
            className={`sidebar-link ${location.pathname === '/news' ? 'active' : ''}`}
          >
            <Newspaper size={20} />
            Новини
          </Link>
          {user?.role === 'admin' && (
            <Link 
              to="/admin" 
              className={`sidebar-link ${location.pathname === '/admin' ? 'active' : ''}`}
            >
              <Settings size={20} />
              Адмінка
            </Link>
          )}
        </nav>

        {!user?.is_pro && (
          <div className="glass-card mb-4" style={{ padding: '1rem', textAlign: 'center' }}>
            <Star size={32} className="mb-2 mx-auto" style={{ color: '#f59e0b' }} />
            <h4 style={{ margin: '0.5rem 0' }}>Отримай Pro</h4>
            <p style={{ fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Відкрий доступ до всіх тем</p>
            <p style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1rem' }}>700 грн</p>
            <button onClick={() => setShowPayment(true)} className="btn btn-primary" style={{ width: '100%', fontSize: '0.875rem' }}>
              💳 Придбати
            </button>
          </div>
        )}

        <button onClick={logout} className="sidebar-link" style={{ background: 'transparent', border: 'none', width: '100%', cursor: 'pointer', color: 'var(--danger)' }}>
          <LogOut size={20} />
          Вийти
        </button>
      </div>

      {showPayment && <PaymentModal onClose={() => setShowPayment(false)} />}
    </>
  );
}
