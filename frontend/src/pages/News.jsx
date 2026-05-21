import { useEffect, useState } from 'react';
import axios from 'axios';

export default function News() {
  const [news, setNews] = useState({ title: '', content: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get('/api/news')
      .then(response => {
        setNews(response.data.news || { title: '', content: '' });
      })
      .catch(() => {
        setError('Не вдалося завантажити новини.');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-main">Завантаження новин...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-danger">{error}</div>;
  }

  return (
    <div className="animate-fade-in">
      <div className="flex-between mb-6">
        <div>
          <h1>{news.title || 'Новини PHP та фреймворків'}</h1>
          <p className="text-muted" style={{ maxWidth: '680px' }}>
            Тут зібрано останні оновлення і тренди для PHP, Laravel та Symfony.
          </p>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '1.75rem', lineHeight: '1.8', whiteSpace: 'pre-line', color: 'var(--text-main)' }}>
        {news.content || 'Наразі немає активних новин. Адміністратор може додати їх у панелі адміністрування.'}
      </div>
    </div>
  );
}
