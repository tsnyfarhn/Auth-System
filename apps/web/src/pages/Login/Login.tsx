import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { LoginAsync } from '../../services/AuthService';
import styles from './Login.module.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // const [isChecked, setIsChecked] = useState(false);
  const { setAccessToken } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError('');
    setLoading(true);

    try {
      const data = await LoginAsync({ email, password });

      setAccessToken(data.accessToken);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginWrapper}>
      <div className={styles.headerContainer}>
        <div className={styles.logoWrapper}>
          <span className={styles.headerText}>Login</span>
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
            <span className={styles.titleText}>WELCOME BACK</span>
            <p className={styles.subTitleText}>
              Sign in to your{' '}
              <span className={styles.subTitleTextBold}>account</span>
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
                    onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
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

              <div className={styles.subFieldContainer}>
                <div className={styles.rememberContainer}>
                  <input
                    id="remember"
                    type="checkbox"
                    // onChange={(e) => setIsChecked(e.target.checked)}
                    className={styles.rememberCheckbox}
                  />

                  <label htmlFor="remember" className={styles.rememberLabel}>
                    Remember Me
                  </label>
                </div>

                <a
                  href="/forgot-password"
                  onClick={() => {
                    navigate('/forgot-password');
                  }}
                  className={styles.forgotPasswordText}
                >
                  Forgot Password?
                </a>
              </div>

              <button
                onClick={handleLogin}
                disabled={loading}
                className={styles.signInButton}
              >
                <span className={styles.signInText}>
                  {loading ? 'Loading...' : 'SIGN IN'}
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

              <div className={styles.registerContainer}>
                <p className={styles.registerText}>
                  Don't have an account?{' '}
                  <a
                    href="/register"
                    onClick={() => {
                      navigate('/register');
                    }}
                    className={styles.registerLink}
                  >
                    Sign Up
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
