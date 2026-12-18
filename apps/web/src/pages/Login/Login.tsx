import { Link } from 'react-router-dom';
import { CircleAlert, Eye, EyeOff } from 'lucide-react';
import { useLogin } from '../../hooks/useLogin';
import styles from './Login.module.css';

export default function Login() {
  const {
    inputs,
    errors,
    loading,
    showPassword,
    handleInputChange,
    handleShowPassword,
    handleRememberMe,
    handleLogin,
  } = useLogin();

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

                <div className={styles.passwordInputContainer}>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="your password"
                    value={inputs.password}
                    onChange={handleInputChange}
                    onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                    className={`${styles.passwordInput} ${errors.password ? styles.passwordInputError : ''}`}
                  />

                  <button
                    onClick={handleShowPassword}
                    className={styles.showPasswordButton}
                  >
                    {showPassword ? (
                      <Eye className={styles.showPasswordIcon} />
                    ) : (
                      <EyeOff className={styles.showPasswordIcon} />
                    )}
                  </button>
                </div>

                {errors.password && (
                  <div className={styles.errorContainer}>
                    <CircleAlert className={styles.errorIcon} />

                    <span className={styles.errorText}>{errors.password}</span>
                  </div>
                )}
              </div>

              <div className={styles.actionContainer}>
                <div className={styles.helpContainer}>
                  <div className={styles.rememberContainer}>
                    <input
                      id="remember"
                      type="checkbox"
                      checked={inputs.rememberMe}
                      onChange={handleRememberMe}
                      className={styles.rememberCheckbox}
                    />

                    <label htmlFor="remember" className={styles.rememberLabel}>
                      Remember Me
                    </label>
                  </div>

                  <Link
                    to="/forgot-password"
                    className={styles.forgotPasswordText}
                  >
                    Forgot Password?
                  </Link>
                </div>

                <button
                  type="submit"
                  onClick={handleLogin}
                  disabled={loading}
                  className={styles.signInButton}
                >
                  <span className={styles.signInText}>
                    {loading ? 'Loading...' : 'SIGN IN'}
                  </span>
                </button>
              </div>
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
                  <Link to="/register" className={styles.registerLink}>
                    Sign Up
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
