import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft } from 'lucide-react';
import QuizComponent from '../components/QuizComponent';

export default function TopicDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Quiz state
  const [activeQuiz, setActiveQuiz] = useState(null); // 'theory' або 'practice'

  useEffect(() => {
    fetchTopic();
  }, [id]);

  const fetchTopic = async () => {
    try {
      const res = await axios.get(`/api/topics/${id}`);
      setTopic(res.data.topic);
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка завантаження');
    } finally {
      setLoading(false);
    }
  };

  const handleStartQuiz = (type) => {
    setActiveQuiz(type);
  };

  if (loading) return <div className="p-8 text-center">Завантаження...</div>;
  if (error) return <div className="text-danger p-4">{error}</div>;
  if (!topic) return null;

  const isTopicCompleted = topic.progress?.theory_score >= 60 && topic.progress?.practice_score >= 60;

  return (
    <div className="animate-fade-in">
      <button onClick={() => navigate('/courses')} className="btn btn-outline mb-6">
        <ArrowLeft size={16} /> Назад до курсів
      </button>

      {/* If quiz is active, show the QuizComponent */}
      {activeQuiz ? (
        <div>
          <button className="btn btn-outline mb-4" onClick={() => setActiveQuiz(null)}>
            <ArrowLeft size={16} /> Скасувати тест та повернутись
          </button>
          <QuizComponent 
            topicId={id} 
            type={activeQuiz} 
            onCancel={() => setActiveQuiz(null)}
            onFinished={(score) => {
              fetchTopic(); // Оновлюємо результати після завершення тесту
            }}
          />
        </div>
      ) : (
        <div className="glass-card mb-8">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <h1 className="mb-4 text-primary" style={{ margin: 0 }}>{topic.title}</h1>
            {isTopicCompleted && (
              <span style={{ padding: '0.5rem 0.8rem', background: 'rgba(34,197,94,0.12)', color: 'var(--success)', borderRadius: '999px', fontWeight: '600', fontSize: '0.95rem' }}>
                Тема завершена
              </span>
            )}
          </div>
          
          <h3 className="mb-2">Конспект по темі:</h3>
          <div className="mb-6" style={{ 
            background: 'rgba(0,0,0,0.2)', 
            padding: '1.5rem', 
            borderRadius: '0.5rem', 
            border: '1px solid var(--border)',
            whiteSpace: 'pre-wrap',
            lineHeight: '1.6'
          }}>
            {topic.theory_content}
          </div>

          {topic.code_example && (
            <>
              <h3 className="mb-2">Приклад коду:</h3>
              <pre className="mb-6" style={{ background: '#1e1e1e', padding: '1rem', borderRadius: '0.5rem', overflowX: 'auto' }}>
                <code style={{ fontFamily: 'monospace', color: '#88da88' }}>{topic.code_example}</code>
              </pre>
            </>
          )}

          {/* Результати тестів, якщо вони вже були пройдені */}
          {topic.progress && (topic.progress.theory_score > 0 || topic.progress.practice_score > 0) && (
            <div className="mb-6 p-4 animate-fade-in" style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border)', borderRadius: '0.75rem' }}>
              <h3 className="mb-4" style={{ fontSize: '1.1rem', color: 'var(--primary)', margin: 0 }}>Ваш найкращий результат:</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                <div style={{ padding: '1rem', background: 'rgba(0, 0, 0, 0.3)', borderRadius: '0.5rem', border: '1px solid var(--border)', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Теорія</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: topic.progress.theory_score >= 60 ? 'var(--success)' : 'var(--danger)' }}>
                    {topic.progress.theory_score}%
                  </div>
                  <div style={{ fontSize: '0.75rem', color: topic.progress.theory_score >= 60 ? 'var(--success)' : 'var(--text-muted)', marginTop: '0.25rem' }}>
                    {topic.progress.theory_score >= 60 ? 'Складено' : 'Не складено'}
                  </div>
                </div>
                <div style={{ padding: '1rem', background: 'rgba(0, 0, 0, 0.3)', borderRadius: '0.5rem', border: '1px solid var(--border)', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Практика</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: topic.progress.practice_score >= 60 ? 'var(--success)' : 'var(--danger)' }}>
                    {topic.progress.practice_score}%
                  </div>
                  <div style={{ fontSize: '0.75rem', color: topic.progress.practice_score >= 60 ? 'var(--success)' : 'var(--text-muted)', marginTop: '0.25rem' }}>
                    {topic.progress.practice_score >= 60 ? 'Складено' : 'Не складено'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Історія спроб */}
          {topic.attempts && topic.attempts.length > 0 && (
            <div className="mb-6 p-4 animate-fade-in" style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border)', borderRadius: '0.75rem', marginTop: '1.5rem' }}>
              <h3 className="mb-4" style={{ fontSize: '1.1rem', color: 'var(--primary)', margin: 0 }}>Історія всіх спроб:</h3>
              <div style={{ maxHeight: '250px', overflowY: 'auto', marginTop: '1rem', paddingRight: '0.5rem' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                      <th style={{ padding: '0.5rem 1rem' }}>Дата</th>
                      <th style={{ padding: '0.5rem 1rem' }}>Тип</th>
                      <th style={{ padding: '0.5rem 1rem' }}>Вірних відповідей</th>
                      <th style={{ padding: '0.5rem 1rem' }}>Оцінка</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topic.attempts.map((attempt) => {
                      const dateStr = new Date(attempt.created_at).toLocaleString('uk-UA', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      });
                      const isPassed = attempt.score >= 60;
                      return (
                        <tr key={attempt.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>{dateStr}</td>
                          <td style={{ padding: '0.75rem 1rem' }}>
                            <span className={`badge ${attempt.type === 'theory' ? 'badge-free' : 'badge-pro'}`} style={{ fontSize: '0.75rem' }}>
                              {attempt.type === 'theory' ? 'Теорія' : 'Практика'}
                            </span>
                          </td>
                          <td style={{ padding: '0.75rem 1rem' }}>{attempt.correct_count} / {attempt.total_questions}</td>
                          <td style={{ padding: '0.75rem 1rem', fontWeight: 'bold', color: isPassed ? 'var(--success)' : 'var(--danger)' }}>
                            {attempt.score}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex-between gap-4 mt-8 pt-6" style={{ borderTop: '1px solid var(--border)' }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => handleStartQuiz('theory')}>
              {topic.progress?.theory_score > 0 ? 'Пройти тест знову (Теорія)' : 'Пройти тест (Теорія)'}
            </button>
            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => handleStartQuiz('practice')}>
              {topic.progress?.practice_score > 0 ? 'Пройти тест знову (Практика)' : 'Пройти тест (Практика)'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
