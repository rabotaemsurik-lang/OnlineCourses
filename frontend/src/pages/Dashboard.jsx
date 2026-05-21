import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Trophy, BookOpen, Star, Upload } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [avatarUploading, setAvatarUploading] = useState(false);

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    try {
      const res = await axios.get('/api/progress');
      setProgress(res.data.progress);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    setAvatarUploading(true);
    try {
      await axios.post('/api/user/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Аватар успішно завантажено!');
    } catch (err) {
      alert('Помилка завантаження аватару');
    } finally {
      setAvatarUploading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-main">Завантаження дашборду...</div>;

  const getBranchColor = (branch) => {
    switch(branch) {
      case 'php': return '#8b5cf6'; // secondary
      case 'laravel': return '#ef4444'; // danger
      case 'symfony': return '#10b981'; // success
      default: return '#6366f1';
    }
  };

  // Підготовка даних для графіка
  const chartData = progress.map(item => ({
    name: item.title.substring(0, 15) + '...',
    theory: item.theory_score,
    practice: item.practice_score,
    branch: item.branch,
    fullTitle: item.title
  }));

  const avgTheory = progress.length ? Math.round(progress.reduce((sum, item) => sum + item.theory_score, 0) / progress.length) : 0;
  const avgPractice = progress.length ? Math.round(progress.reduce((sum, item) => sum + item.practice_score, 0) / progress.length) : 0;

  return (
    <div className="animate-fade-in">
      <div className="flex-between mb-8">
        <div>
          <h1>Дашборд</h1>
          <p>Огляд вашого прогресу та досягнень</p>
        </div>
        
        {/* Робота з файлами - Завантаження аватарки */}
        <div className="glass-card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div>
            <div style={{ fontWeight: '600' }}>Аватар профілю</div>
            <div className="text-muted" style={{ fontSize: '0.875rem' }}>Завантажте фото</div>
          </div>
          <label className="btn btn-outline" style={{ cursor: 'pointer', padding: '0.5rem 1rem' }}>
            {avatarUploading ? 'Завантаження...' : <><Upload size={16} /> Обрати</>}
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarUpload} disabled={avatarUploading} />
          </label>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-card">
          <div className="flex-between mb-2">
            <h3 style={{ margin: 0 }}>Пройдено тем</h3>
            <BookOpen className="text-primary" />
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{progress.length}</div>
        </div>
        
        <div className="glass-card">
          <div className="flex-between mb-2">
            <h3 style={{ margin: 0 }}>Сер. бал теорії</h3>
            <Trophy className="text-secondary" />
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{avgTheory}%</div>
        </div>

        <div className="glass-card">
          <div className="flex-between mb-2">
            <h3 style={{ margin: 0 }}>Сер. бал практики</h3>
            <Star className="text-success" />
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{avgPractice}%</div>
        </div>
      </div>

      <h2 className="mb-4">Прогрес по темах</h2>
      <div className="glass-card" style={{ height: '400px', padding: '2rem' }}>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="name" stroke="var(--text-muted)" />
              <YAxis stroke="var(--text-muted)" />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '0.5rem' }}
                cursor={{fill: 'rgba(255,255,255,0.05)'}}
              />
              <Bar dataKey="theory" name="Теорія %" fill="var(--primary)" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getBranchColor(entry.branch)} />
                ))}
              </Bar>
              <Bar dataKey="practice" name="Практика %" fill="var(--secondary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
            Ви ще не пройшли жодної теми. Почніть навчання!
          </div>
        )}
      </div>
    </div>
  );
}
