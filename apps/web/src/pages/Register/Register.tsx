import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { RegisterAsync } from '../../services/AuthService';
import styles from './Register.module.css';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async () => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9\s]).+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    setError('');

    if (!email.trim()) {
      setError('Email is required.');
      return;
    }

    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (email.length > 255) {
      setError('Email must not exceed 255 characters.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password.length > 255) {
      setError('Password must not exceed 255 characters.');
      return;
    }

    if (!passwordRegex.test(password)) {
      setError(
        'Password must contain at least one uppercase letter, number, and symbol.',
      );
      return;
    }

    if (!confirmPassword) {
      setError('Confirm password is required.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password does not match.');
      return;
    }

    setLoading(true);

    try {
      await RegisterAsync({
        email: email.trim(),
        password,
        confirmPassword,
      });

      sessionStorage.setItem(
        'pendingVerification',
        JSON.stringify({
          email: email.trim(),
        }),
      );

      navigate('/verify-email');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.registerWrapper}>
      <div className={styles.headerContainer}>
        <div className={styles.logoWrapper}>
          <span className={styles.headerText}>Register</span>
        </div>

        <div className={styles.buttonContainer}>
          <div className={styles.buttonIcon1} />
          <div className={styles.buttonIcon2} />
        </div>
      </div>

      <div className={styles.bodyContainer}>
        <div className={styles.imageContainer}>
          <img
            src="/testimg.jpg"
            alt="Auth Image"
            style={{
              width: '100%',
              height: '530px',
              objectFit: 'contain',
            }}
          />
        </div>

        <div className={styles.contentWrapper}>
          <div className={styles.titleContainer}>
            <span className={styles.titleText}>CREATE ACCOUNT</span>
            <p className={styles.subTitleText}>
              Fill your{' '}
              <span className={styles.subTitleTextBold}> information</span>{' '}
              below
            </p>
          </div>

          <div className={styles.fieldWrapper}>
            <div className={styles.fieldContainer}>
              <div className={styles.emailContainer}>
                <label htmlFor="email" className={styles.emailLabel}>
                  Email
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.emailInput}
                />
              </div>

              <div className={styles.passwordContainer}>
                <label htmlFor="password" className={styles.passwordLabel}>
                  Password
                </label>

                <div className={styles.passwordInputContainer}>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={styles.passwordInput}
                  />

                  <button
                    onClick={() => setShowPassword(!showPassword)}
                    className={styles.showPasswordButton}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className={styles.confirmationPasswordContainer}>
                <label
                  htmlFor="confirmationPassword"
                  className={styles.confirmationPasswordLabel}
                >
                  Confirmation Password
                </label>

                <div className={styles.confirmationPasswordInputContainer}>
                  <input
                    id="confrimationPassword"
                    name="confirmationPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleRegister()}
                    className={styles.confirmationPasswordInput}
                  />

                  <button
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className={styles.showPasswordButton}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
              </div>

              <button
                onClick={handleRegister}
                disabled={loading}
                className={styles.registerButton}
              >
                <span className={styles.registerText}>
                  {loading ? 'Loading...' : 'REGISTER'}
                </span>
              </button>

              {error && <span className={styles.errorText}>{error}</span>}
            </div>

            <div className={styles.footerContainer}>
              <div className={styles.dividerContainer}>
                <div className={styles.dividerLine} />
                {[...Array(9)].map((_, i) => (
                  <div key={i} className={styles.dividerDot} />
                ))}
                <div className={styles.dividerLine} />
              </div>

              <div className={styles.loginContainer}>
                <a
                  href="/login"
                  onClick={() => {
                    navigate('/login');
                  }}
                  className={styles.loginText}
                >
                  Sign In
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
