import { useState } from 'react';
import { CreditCard, Lock, X, CheckCircle, Star, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Утилітарна функція — форматування номера карти (блоки по 4 цифри)
const formatCardNumber = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
};

// Утилітарна функція — форматування дати (MM/YY)
const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) return digits.slice(0, 2) + '/' + digits.slice(2);
  return digits;
};

// Визначення типу картки за першою цифрою
const getCardType = (number) => {
  const digit = number.replace(/\s/g, '')[0];
  if (digit === '4') return 'Visa';
  if (digit === '5') return 'Mastercard';
  if (digit === '3') return 'Amex';
  return null;
};

const CARD_TYPE_COLORS = {
  Visa: '#1a1f71',
  Mastercard: '#eb001b',
  Amex: '#007bc1',
};

export default function PaymentModal({ onClose }) {
  const { upgradePro } = useAuth();

  const [step, setStep] = useState('form'); // 'form' | 'processing' | 'success' | 'error'
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    cardHolder: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    let formatted = value;

    if (name === 'cardNumber') formatted = formatCardNumber(value);
    if (name === 'expiry') formatted = formatExpiry(value);
    if (name === 'cvv') formatted = value.replace(/\D/g, '').slice(0, 3);
    if (name === 'cardHolder') formatted = value.toUpperCase().slice(0, 26);

    setForm((prev) => ({ ...prev, [name]: formatted }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    const digits = form.cardNumber.replace(/\s/g, '');

    if (digits.length !== 16) newErrors.cardNumber = 'Введіть 16-значний номер картки';
    if (!/^\d{2}\/\d{2}$/.test(form.expiry)) {
      newErrors.expiry = 'Формат: MM/YY';
    } else {
      const [mm, yy] = form.expiry.split('/').map(Number);
      const now = new Date();
      const expDate = new Date(2000 + yy, mm - 1);
      if (mm < 1 || mm > 12) newErrors.expiry = 'Невірний місяць';
      else if (expDate < now) newErrors.expiry = 'Термін дії картки закінчився';
    }
    if (form.cvv.length !== 3) newErrors.cvv = 'CVV2 — 3 цифри';
    if (form.cardHolder.trim().length < 4) newErrors.cardHolder = "Введіть ім'я власника картки";

    return newErrors;
  };

  const handleSubmit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setStep('processing');

    // Симуляція обробки платежу (2 секунди)
    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      await upgradePro();
      setStep('success');
    } catch {
      setStep('error');
    }
  };

  const cardType = getCardType(form.cardNumber);

  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, padding: '1rem',
      }}
      onClick={(e) => { if (e.target === e.currentTarget && step !== 'processing') onClose(); }}
    >
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: '1.25rem',
          width: '100%', maxWidth: '460px',
          overflow: 'hidden',
          boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
          animation: 'slideUp 0.3s ease',
        }}
      >
        {/* ─── ШАПКА ─── */}
        <div style={{
          background: 'linear-gradient(135deg, var(--primary) 0%, #7c3aed 100%)',
          padding: '1.5rem',
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <Star size={20} style={{ color: '#fbbf24' }} />
              <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>Придбати PRO</span>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.75)' }}>Доступ до всіх тем та матеріалів</div>
          </div>
          {step !== 'processing' && (
            <button
              onClick={onClose}
              style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* ─── ВМІСТ ─── */}
        <div style={{ padding: '1.75rem' }}>

          {/* КРОК: ФОРМА */}
          {step === 'form' && (
            <>
              {/* Підсумок замовлення */}
              <div style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border)',
                borderRadius: '0.75rem',
                padding: '1rem',
                marginBottom: '1.5rem',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div>
                  <div style={{ fontWeight: 600 }}>PHP Pro Mastery — Повний доступ</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Безстроковий доступ до всіх тем</div>
                </div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)', whiteSpace: 'nowrap' }}>700 грн</div>
              </div>

              {/* Поле: Номер картки */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Номер картки
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    name="cardNumber"
                    value={form.cardNumber}
                    onChange={handleChange}
                    placeholder="0000 0000 0000 0000"
                    maxLength={19}
                    style={inputStyle(!!errors.cardNumber)}
                  />
                  <div style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    {cardType ? (
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: CARD_TYPE_COLORS[cardType] || 'var(--primary)', background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.5rem', borderRadius: '0.25rem' }}>
                        {cardType}
                      </span>
                    ) : (
                      <CreditCard size={18} style={{ color: 'var(--text-muted)' }} />
                    )}
                  </div>
                </div>
                {errors.cardNumber && <FieldError msg={errors.cardNumber} />}
              </div>

              {/* Поле: Ім'я власника */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Ім'я власника (як на картці)
                </label>
                <input
                  name="cardHolder"
                  value={form.cardHolder}
                  onChange={handleChange}
                  placeholder="IVAN PETRENKO"
                  style={inputStyle(!!errors.cardHolder)}
                />
                {errors.cardHolder && <FieldError msg={errors.cardHolder} />}
              </div>

              {/* Поля: Дата + CVV */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                    Термін дії
                  </label>
                  <input
                    name="expiry"
                    value={form.expiry}
                    onChange={handleChange}
                    placeholder="MM/YY"
                    maxLength={5}
                    style={inputStyle(!!errors.expiry)}
                  />
                  {errors.expiry && <FieldError msg={errors.expiry} />}
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                    CVV2
                  </label>
                  <input
                    name="cvv"
                    value={form.cvv}
                    onChange={handleChange}
                    placeholder="•••"
                    maxLength={3}
                    type="password"
                    style={inputStyle(!!errors.cvv)}
                  />
                  {errors.cvv && <FieldError msg={errors.cvv} />}
                </div>
              </div>

              {/* Кнопка оплати */}
              <button
                onClick={handleSubmit}
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', fontWeight: 700 }}
              >
                <Lock size={16} style={{ marginRight: '0.5rem' }} />
                Оплатити 700 грн
              </button>

              {/* Захист */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                <Lock size={12} />
                Захищено 256-bit SSL шифруванням • Симуляція оплати
              </div>
            </>
          )}

          {/* КРОК: ОБРОБКА */}
          {step === 'processing' && (
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', border: '4px solid var(--border)', borderTopColor: 'var(--primary)', animation: 'spin 0.8s linear infinite', margin: '0 auto 1.5rem' }} />
              <h3 style={{ marginBottom: '0.5rem' }}>Обробка платежу...</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Будь ласка, не закривайте це вікно</p>
            </div>
          )}

          {/* КРОК: УСПІХ */}
          {step === 'success' && (
            <div style={{ textAlign: 'center', padding: '1.5rem 1rem' }}>
              <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', border: '2px solid var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                <CheckCircle size={36} style={{ color: 'var(--success)' }} />
              </div>
              <h3 style={{ marginBottom: '0.5rem', color: 'var(--success)' }}>Оплата успішна!</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                700 грн успішно списано з картки
              </p>
              <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Вітаємо! 🎉 Ви отримали статус <strong style={{ color: '#fbbf24' }}>PRO</strong>. Всі закриті теми тепер доступні.
              </p>
              <button className="btn btn-primary" onClick={onClose} style={{ width: '100%' }}>
                Чудово!
              </button>
            </div>
          )}

          {/* КРОК: ПОМИЛКА */}
          {step === 'error' && (
            <div style={{ textAlign: 'center', padding: '1.5rem 1rem' }}>
              <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.15)', border: '2px solid var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                <AlertCircle size={36} style={{ color: 'var(--danger)' }} />
              </div>
              <h3 style={{ marginBottom: '0.5rem', color: 'var(--danger)' }}>Помилка оплати</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Не вдалося обробити платіж. Перевірте дані та спробуйте ще раз.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <button className="btn btn-outline" onClick={onClose}>Скасувати</button>
                <button className="btn btn-primary" onClick={() => setStep('form')}>Спробувати знову</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

/* ─── допоміжні компоненти / стилі ─── */
function FieldError({ msg }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.35rem', color: 'var(--danger)', fontSize: '0.8rem' }}>
      <AlertCircle size={12} /> {msg}
    </div>
  );
}

function inputStyle(hasError) {
  return {
    width: '100%',
    padding: '0.7rem 0.9rem',
    background: 'rgba(255,255,255,0.04)',
    border: `1px solid ${hasError ? 'var(--danger)' : 'var(--border)'}`,
    borderRadius: '0.5rem',
    color: 'var(--text-main)',
    fontSize: '0.95rem',
    outline: 'none',
    fontFamily: 'inherit',
    letterSpacing: '0.05em',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box',
  };
}
