import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Lock, PlayCircle } from 'lucide-react';
import PaymentModal from '../components/PaymentModal';

export default function CourseList() {
  const [branches, setBranches] = useState({ php: [], laravel: [], symfony: [] });
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      const res = await axios.get('/api/topics');
      setBranches(res.data.branches);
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
                      <h4 style={{ margin: 0, color: isLocked ? 'var(--text-muted)' : 'var(--text-main)' }}>
                        {topic.title}
                      </h4>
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
