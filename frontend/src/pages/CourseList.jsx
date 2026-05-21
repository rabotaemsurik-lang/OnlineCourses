import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Lock, PlayCircle, CheckCircle2 } from 'lucide-react';
import PaymentModal from '../components/PaymentModal';

export default function CourseList() {
  const [branches, setBranches] = useState({ php: [], laravel: [], symfony: [] });
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [topicsRes, progressRes] = await Promise.all([
        axios.get('/api/topics'),
        axios.get('/api/progress'),
      ]);
      setBranches(topicsRes.data.branches);
      const normalizedProgress = (progressRes.data.progress || []).map(item => ({
        ...item,
        topic_id: Number(item.topic_id),
        theory_score: Number(item.theory_score),
        practice_score: Number(item.practice_score),
        completed: Number(item.completed) === 1 ? 1 : 0,
      }));
      setProgress(normalizedProgress);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTopicClick = (topic) => {
    if (topic.is_pro && !user?.is_pro) {
      setShowPayment(true);
      return;
    }
    navigate(`/topic/${topic.id}`);
  };

  if (loading) return <div>Завантаження...</div>;

  const completedTopicIds = new Set(
    progress.filter(item => Number(item.completed) === 1).map(item => item.topic_id)
  );

  const branchTitles = {
    php: 'Програмування на мові PHP + Backend',
    laravel: 'Laravel Framework',
    symfony: 'Symfony Framework'
  };

  return (
    <>
      <div className="animate-fade-in">
        <h1 className="mb-8">Доступні курси</h1>

        {Object.keys(branches).map((branchKey) => (
          <div key={branchKey} className="mb-8">
            <h2 className="mb-4" style={{ color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
              {branchTitles[branchKey]}
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
              {branches[branchKey].map((topic) => {
                const isLocked = topic.is_pro && !user?.is_pro;

                return (
                  <div
                    key={topic.id}
                    className={`topic-item ${isLocked ? 'locked' : ''}`}
                    onClick={() => handleTopicClick(topic)}
                    title={isLocked ? 'Доступно тільки для PRO' : topic.title}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <h4 style={{ margin: 0, color: isLocked ? 'var(--text-muted)' : 'var(--text-main)' }}>
                          {topic.title}
                        </h4>
                        {completedTopicIds.has(Number(topic.id)) && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(34,197,94,0.12)', color: '#22c55e', padding: '0.25rem 0.55rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600, marginTop: '0.25rem' }}>
                            <CheckCircle2 size={14} /> Завершено
                          </span>
                        )}
                      </div>
                      {topic.is_pro && (
                        <span className="badge badge-pro mt-2" style={{ display: 'inline-block', fontSize: '0.65rem' }}>PRO</span>
                      )}
                    </div>
                    <div>
                      {isLocked ? (
                        <Lock className="text-danger" size={20} />
                      ) : (
                        <PlayCircle className="text-success" size={24} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {showPayment && (
        <PaymentModal onClose={() => setShowPayment(false)} />
      )}
    </>
  );
}
