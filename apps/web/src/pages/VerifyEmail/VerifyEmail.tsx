import { CircleAlert } from 'lucide-react';
import { useVerify } from '../../hooks/useVerify';
import styles from './VerifyEmail.module.css';

export default function VerifyEmail() {
  const {
    otp,
    inputRefs,
    countdown,
    resending,
    loading,
    error,
    formatCountdown,
    handleInputChange,
    handleInputKey,
    handlePaste,
    handleVerify,
    handleResendCode,
  } = useVerify();

  return (
    <div className={styles.verifyEmailWrapper}>
      <div className={styles.headerContainer}>
        <div className={styles.logoWrapper}>
          <span className={styles.headerText}>Verification</span>
        </div>

        <div className={styles.buttonContainer}>
          <div className={styles.buttonIcon1} />
          <div className={styles.buttonIcon2} />
        </div>
      </div>

      <div className={styles.bodyContainer}>
        <div className={styles.contentWrapper}>
          <div className={styles.titleContainer}>
            <span className={styles.titleText}>VERIFY EMAIL</span>
            <p className={styles.subTitleText}>
              Enter the 6-digit{' '}
              <span className={styles.subTitleTextBold}>verification code</span>{' '}
              sent to your email
            </p>
          </div>

          <div className={styles.fieldWrapper}>
            <div className={styles.fieldContainer}>
              <div className={styles.verifyContainer}>
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    id={String(index)}
                    name="verify"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={digit}
                    onChange={handleInputChange}
                    onKeyDown={handleInputKey}
                    onPaste={handlePaste}
                    className={styles.verifyInput}
                  />
                ))}
              </div>

              {error && (
                <div className={styles.errorContainer}>
                  <CircleAlert className={styles.errorIcon} />

                  <span className={styles.errorText}>{error}</span>
                </div>
              )}

              <button
                disabled={loading}
                onClick={handleVerify}
                className={styles.verifyButton}
              >
                <span className={styles.verifyText}>
                  {loading ? 'Verifying...' : 'VERIFY EMAIL'}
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

              <div className={styles.resendContainer}>
                {countdown > 0 ? (
                  <span className={styles.countdownText}>
                    Resend code in {formatCountdown(countdown)}
                  </span>
                ) : (
                  <p className={styles.resendText}>
                    Didn't recieve it?{' '}
                    <button
                      disabled={resending}
                      onClick={handleResendCode}
                      className={styles.resendButton}
                    >
                      {resending ? 'Sending...' : 'Resend Code'}
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
