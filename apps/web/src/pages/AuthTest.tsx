import { useAuth } from '../hooks/useAuth';

export default function AuthTest() {
  const { accessToken, setAccessToken } = useAuth();

  return (
    <div>
      <p>Access Token: {accessToken ?? 'Empty'}</p>

      <button onClick={() => setAccessToken('test-token')}>Set Token</button>

      <button onClick={() => setAccessToken(null)}>Clear Token</button>
    </div>
  );
}
