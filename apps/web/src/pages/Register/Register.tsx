import { Link } from 'react-router-dom';
import { CircleAlert } from 'lucide-react';
import styles from './Register.module.css';
import { useRegister } from '../../hooks/useRegister';

export default function Register() {
  const { inputs, errors, loading, handleRegister, handleInputChange } =
    useRegister();

  // const [email, setEmail] = useState('');
  // const [password, setPassword] = useState('');
  // const [confirmPassword, setConfirmPassword] = useState('');
  // const [showPassword, setShowPassword] = useState(false);
  // const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // const [error, setError] = useState('');
  // const [loading, setLoading] = useState(false);

  // const navigate = useNavigate();

  // const handleRegister = async () => {
  //   const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9\s]).+$/;
  //   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  //   setError('');

  //   if (!email.trim()) {
  //     setError('Email is required.');
  //     return;
  //   }

  //   if (!emailRegex.test(email)) {
  //     setError('Please enter a valid email address.');
  //     return;
  //   }

  //   if (email.length > 255) {
  //     setError('Email must not exceed 255 characters.');
  //     return;
  //   }

  //   if (password.length < 8) {
  //     setError('Password must be at least 8 characters.');
  //     return;
  //   }

  //   if (password.length > 255) {
  //     setError('Password must not exceed 255 characters.');
  //     return;
  //   }

  //   if (!passwordRegex.test(password)) {
  //     setError(
  //       'Password must contain at least one uppercase letter, number, and symbol.',
  //     );
  //     return;
  //   }

  //   if (!confirmPassword) {
  //     setError('Confirm password is required.');
  //     return;
  //   }

  //   if (password !== confirmPassword) {
  //     setError('Password does not match.');
  //     return;
  //   }

  //   setLoading(true);

  //   try {
  //     await RegisterAsync({
  //       email: email.trim(),
  //       password,
  //       confirmPassword,
  //     });

  //     sessionStorage.setItem(
  //       'pendingVerification',
  //       JSON.stringify({
  //         email: email.trim(),
  //       }),
  //     );

  //     navigate('/verify-email');
  //   } catch (err) {
  //     setError(err instanceof Error ? err.message : 'Registration failed.');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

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
                  value={inputs.email}
                  onChange={handleInputChange}
                  className={`${styles.emailInput} ${errors.email ? styles.emailInputError : ''}`}
                />

                {errors.email && (
                  <div className={styles.errorContainer}>
                    <CircleAlert className={styles.errorIcon} />

                    <span className={styles.errorText}>{errors.email}</span>
                  </div>
                )}
              </div>

              <div className={styles.passwordContainer}>
                <label htmlFor="password" className={styles.passwordLabel}>
                  Password
                </label>

                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="your password"
                  value={inputs.password}
                  onChange={handleInputChange}
                  className={`${styles.passwordInput} ${errors.password ? styles.passwordInputError : ''}`}
                />

                {errors.password && (
                  <div className={styles.errorContainer}>
                    <CircleAlert className={styles.errorIcon} />

                    <span className={styles.errorText}>{errors.password}</span>
                  </div>
                )}
              </div>

              <div className={styles.confirmPasswordContainer}>
                <label
                  htmlFor="confirmPassword"
                  className={styles.confirmPasswordLabel}
                >
                  Confirmation Password
                </label>

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="your password"
                  value={inputs.confirmPassword}
                  onChange={handleInputChange}
                  onKeyDown={(e) => e.key === 'Enter' && handleRegister()}
                  className={`${styles.confirmPasswordInput} ${errors.confirmPassword ? styles.confirmPasswordInputErorr : ''}`}
                />

                {errors.confirmPassword && (
                  <div className={styles.errorContainer}>
                    <CircleAlert className={styles.errorIcon} />

                    <span className={styles.errorText}>
                      {errors.confirmPassword}
                    </span>
                  </div>
                )}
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
                <p className={styles.loginText}>
                  Already have an account?{' '}
                  <Link to="/login" className={styles.loginLink}>
                    Sign In
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
