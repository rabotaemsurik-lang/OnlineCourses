import { Link } from 'react-router-dom';
import { BookOpen, Code, Trophy, ShieldCheck } from 'lucide-react';

export default function LandingPage() {
  return (
    <div>
      {/* Navbar */}
      <nav className="container flex-between" style={{ padding: '1.5rem' }}>
        <div className="text-primary flex-between" style={{ gap: '0.5rem', fontWeight: 'bold', fontSize: '1.5rem' }}>
          <BookOpen size={32} />
          PHP Pro Mastery
        </div>
        <div className="flex-between gap-4">
          <Link to="/auth?tab=login" className="btn btn-outline">Увійти</Link>
          <Link to="/auth?tab=register" className="btn btn-primary">Реєстрація</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="container animate-fade-in" style={{ paddingTop: '6rem', paddingBottom: '6rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '4rem', lineHeight: '1.1', marginBottom: '1.5rem', background: 'linear-gradient(to right, #f8fafc, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Стань майстром PHP та фреймворків
        </h1>
        <p className="text-muted" style={{ fontSize: '1.25rem', maxWidth: '800px', margin: '0 auto 3rem auto' }}>
          Інтерактивна платформа для вивчення PHP, Laravel та Symfony. Теорія, практика та тестування в одному місці.
        </p>
        
        <div className="flex-between" style={{ justifyContent: 'center', gap: '1rem', marginBottom: '6rem' }}>
          <Link to="/auth?tab=register" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.125rem' }}>
            Почати безкоштовно
          </Link>
          <a href="#features" className="btn btn-outline" style={{ padding: '1rem 2rem', fontSize: '1.125rem' }}>
            Дізнатись більше
          </a>
        </div>

        {/* Features */}
        <div id="features" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', textAlign: 'left' }}>
          <div className="glass-card">
            <Code size={40} className="text-primary mb-4" />
            <h3 style={{ fontSize: '1.5rem' }}>3 Напрямки</h3>
            <p className="text-muted">Вивчай чистий PHP, Laravel або Symfony. Структуровані курси від базових конструкцій до складних архітектур.</p>
          </div>
          <div className="glass-card">
            <Trophy size={40} className="mb-4" style={{ color: 'var(--secondary)' }} />
            <h3 style={{ fontSize: '1.5rem' }}>Тестування знань</h3>
            <p className="text-muted">Закріплюй матеріал за допомогою теоретичних та практичних тестів. Відстежуй свій прогрес на графіках.</p>
          </div>
          <div className="glass-card">
            <ShieldCheck size={40} className="text-success mb-4" />
            <h3 style={{ fontSize: '1.5rem' }}>Pro Версія</h3>
            <p className="text-muted">Отримай доступ до просунутих тем, таких як Authentication, REST API та складна робота з базами даних.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
