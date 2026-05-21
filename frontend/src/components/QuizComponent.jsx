import { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle, XCircle, ArrowLeft, ArrowRight, Award } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export default function QuizComponent({ topicId, type, onCancel, onFinished }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({}); // { question_id: selected_option_index }
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // Result from server

  useEffect(() => {
    fetchQuestions();
  }, [topicId, type]);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axios.get(`/api/quiz/${topicId}/${type}`);
      setQuestions(res.data.quizzes || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка завантаження питань тесту. Можливо, для цієї теми ще немає питань.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (qId, optionIndex) => {
    if (result) return; // Can't change after submitting
    setAnswers(prev => ({
      ...prev,
      [qId]: optionIndex
    }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      if (!window.confirm('Ви відповіли не на всі питання. Бажаєте завершити тест?')) {
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await axios.post('/api/quiz/submit', {
        topic_id: topicId,
        type: type,
        answers: answers
      });
      setResult(res.data);
      if (onFinished) {
        onFinished(res.data.score);
      }
    } catch (err) {
      alert('Помилка відправки результатів');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Завантаження питань тесту...</div>;
  if (error) return (
    <div className="glass-card text-center p-8">
      <p className="text-danger mb-4">{error}</p>
      <button className="btn btn-outline" onClick={onCancel}>Повернутись</button>
    </div>
  );
  if (questions.length === 0) return (
    <div className="glass-card text-center p-8">
      <p className="mb-4">Для цієї теми ще немає питань.</p>
      <button className="btn btn-outline" onClick={onCancel}>Повернутись</button>
    </div>
  );

  const currentQuestion = questions[currentStep];
  const totalQuestions = questions.length;
  const isLastStep = currentStep === totalQuestions - 1;

  // Safety guard — якщо питання недоступне, повертаємось
  if (!currentQuestion && !result) {
    return (
      <div className="glass-card text-center p-8">
        <p className="mb-4">Не вдалося завантажити питання.</p>
        <button className="btn btn-outline" onClick={onCancel}>Повернутись</button>
      </div>
    );
  }

  // Chart data
  const chartData = result ? [
    { name: 'Правильно', value: result.correct_count, fill: 'var(--success)' },
    { name: 'Неправильно', value: result.total_questions - result.correct_count, fill: 'var(--danger)' }
  ] : [];

  return (
    <div className="animate-fade-in mt-6">
      {!result ? (
        <div className="glass-card">
          <div className="flex-between mb-4">
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Питання {currentStep + 1} з {totalQuestions}
            </span>
            <span className="badge badge-pro" style={{ textTransform: 'capitalize' }}>
              {type === 'theory' ? 'Теорія' : 'Практика'}
            </span>
          </div>

          {/* Progress bar */}
          <div style={{ width: '100%', height: '6px', background: 'var(--border)', borderRadius: '3px', marginBottom: '2rem', overflow: 'hidden' }}>
            <div style={{ width: `${((currentStep + 1) / totalQuestions) * 100}%`, height: '100%', background: 'var(--primary)', transition: 'width 0.3s ease' }} />
          </div>

          <h3 className="mb-6">{currentQuestion.question}</h3>

          <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '2rem' }}>
            {(Array.isArray(currentQuestion?.options) ? currentQuestion.options : []).map((option, idx) => {
              const isSelected = answers[currentQuestion.id] === idx;
              return (
                <div
                  key={idx}
                  onClick={() => handleSelectOption(currentQuestion.id, idx)}
                  style={{
                    padding: '1rem 1.5rem',
                    borderRadius: '0.5rem',
                    border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border)',
                    background: isSelected ? 'rgba(var(--primary-rgb), 0.15)' : 'rgba(255, 255, 255, 0.03)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                  className="quiz-option-hover"
                >
                  <div style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    border: '2px solid ' + (isSelected ? 'var(--primary)' : 'var(--text-muted)'),
                    marginRight: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s'
                  }}>
                    {isSelected && <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--primary)' }} />}
                  </div>
                  <span>{option}</span>
                </div>
              );
            })}
          </div>

          <div className="flex-between">
            <button
              className="btn btn-outline"
              onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
              disabled={currentStep === 0}
            >
              <ArrowLeft size={16} /> Назад
            </button>
            
            {isLastStep ? (
              <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Перевірка...' : 'Здати тест'}
              </button>
            ) : (
              <button
                className="btn btn-primary"
                onClick={() => setCurrentStep(prev => Math.min(totalQuestions - 1, prev + 1))}
              >
                Далі <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div>
          {/* Result view */}
          <div className="glass-card text-center mb-8">
            <Award size={64} className="text-primary mx-auto mb-4" />
            <h2 className="mb-2">Тест завершено!</h2>
            <p className="mb-6">Правильних відповідей: <strong>{result.correct_count}</strong> з {result.total_questions}</p>

            <div style={{ height: '240px', display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div style={{ display: 'inline-block', padding: '1rem 2rem', background: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: result.score >= 60 ? 'var(--success)' : 'var(--danger)' }}>
                Оцінка: {result.score}%
              </span>
              <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {result.score >= 60 ? 'Тест успішно складено!' : 'Тест не складено. Спробуйте ще раз.'}
              </p>
            </div>
            
            <div className="mt-6">
              <button className="btn btn-outline" onClick={onCancel}>Повернутись до теми</button>
            </div>
          </div>

          {/* Details & correct answers review */}
          <div className="glass-card">
            <h3 className="mb-6" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>Аналіз ваших відповідей:</h3>
            
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              {result.details.map((detail, index) => (
                <div 
                  key={detail.id}
                  style={{
                    padding: '1.25rem',
                    borderRadius: '0.5rem',
                    border: '1px solid ' + (detail.is_correct ? 'rgba(var(--success-rgb, 46, 204, 113), 0.3)' : 'rgba(var(--danger-rgb, 231, 76, 60), 0.3)'),
                    background: detail.is_correct ? 'rgba(46, 204, 113, 0.03)' : 'rgba(231, 76, 60, 0.03)'
                  }}
                >
                  <div className="flex-between mb-3">
                    <span style={{ fontWeight: 'bold' }}>Питання #{index + 1}</span>
                    {detail.is_correct ? (
                      <span className="text-success" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem' }}>
                        <CheckCircle size={16} /> Правильно
                      </span>
                    ) : (
                      <span className="text-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem' }}>
                        <XCircle size={16} /> Неправильно
                      </span>
                    )}
                  </div>

                  <p className="mb-4" style={{ fontSize: '1.05rem' }}>{detail.question}</p>

                  <div style={{ display: 'grid', gap: '0.5rem' }}>
                    {(Array.isArray(detail?.options) ? detail.options : []).map((opt, oIdx) => {
                      const isCorrectAnswer = oIdx === detail.correct_option;
                      const isUserAnswer = oIdx === detail.user_option;
                      
                      let optBorder = '1px solid var(--border)';
                      let optBg = 'transparent';
                      let optColor = 'var(--text-main)';

                      if (isCorrectAnswer) {
                        optBorder = '1px solid var(--success)';
                        optBg = 'rgba(46, 204, 113, 0.15)';
                      } else if (isUserAnswer && !detail.is_correct) {
                        optBorder = '1px solid var(--danger)';
                        optBg = 'rgba(231, 76, 60, 0.15)';
                      }

                      return (
                        <div
                          key={oIdx}
                          style={{
                            padding: '0.75rem 1rem',
                            borderRadius: '0.25rem',
                            border: optBorder,
                            background: optBg,
                            color: optColor,
                            fontSize: '0.9rem',
                            display: 'flex',
                            justifyContent: 'between',
                            alignItems: 'center'
                          }}
                        >
                          <span>{opt}</span>
                          {isCorrectAnswer && <span style={{ fontSize: '0.75rem', background: 'var(--success)', color: 'white', padding: '0.1rem 0.4rem', borderRadius: '0.25rem', marginLeft: 'auto' }}>Правильно</span>}
                          {isUserAnswer && !detail.is_correct && <span style={{ fontSize: '0.75rem', background: 'var(--danger)', color: 'white', padding: '0.1rem 0.4rem', borderRadius: '0.25rem', marginLeft: 'auto' }}>Ваша відповідь</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
