import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { LogoutAsync, LogoutAllAsync } from '../services/AuthService';
import { useNavigate } from 'react-router-dom';

export default function AuthTest() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { accessToken, setAccessToken } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setError('');
    setLoading(true);

    try {
      await LogoutAsync();

      setAccessToken(null);
      navigate('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutAll = async () => {
    setError('');
    setLoading(true);

    try {
      await LogoutAllAsync();

      setAccessToken(null);
      navigate('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <p>Access Token: {accessToken?.slice(0, 10) ?? 'Empty'}</p>

      <p>
        <button onClick={() => setAccessToken('test-token')}>Set Token</button>
      </p>

      <p>
        <button onClick={() => setAccessToken(null)}>Clear Token</button>
      </p>

      <p>
        <button onClick={handleLogout} disabled={loading}>
          <span>{loading ? 'Loading...' : 'LOGOUT'}</span>
        </button>
      </p>

      <p>
        <button onClick={handleLogoutAll} disabled={loading}>
          <span>{loading ? 'Loading...' : 'LOGOUT ALL'}</span>
        </button>
      </p>

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}
