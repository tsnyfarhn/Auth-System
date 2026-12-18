import { useState, type ChangeEvent } from 'react';
import { useToast } from '../contexts/Toast/ToastContext';
import { useAuth } from './useAuth';
import { useNavigate } from 'react-router-dom';
import { LoginAsync } from '../services/AuthService';

export function useLogin() {
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [inputs, setInputs] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { showToast } = useToast();
  const { setAccessToken } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    const field = id as keyof typeof errors;

    setInputs((prev) => ({
      ...prev,
      [id]: value,
    }));

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const handleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleRememberMe = (e: ChangeEvent<HTMLInputElement>) => {
    setInputs((prev) => ({ ...prev, rememberMe: e.target.checked }));
  };

  const validateForm = () => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9\s]).+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const newErrors = {
      email: '',
      password: '',
    };

    let isValid = true;

    if (!inputs.email.trim()) {
      newErrors.email = 'Email is required.';
      isValid = false;
    } else if (!emailRegex.test(inputs.email)) {
      newErrors.email = 'Please enter a valid email address.';
      isValid = false;
    }

    if (!inputs.password.trim()) {
      newErrors.password = 'Password is required.';
      isValid = false;
    } else if (!passwordRegex.test(inputs.password)) {
      newErrors.password =
        'Password must contain at least one uppercase letter, number, and symbol.';
      isValid = false;
    }

    setErrors(newErrors);

    return isValid;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      const result = await LoginAsync(inputs);

      showToast(result.message, 'success');
      setAccessToken(result.data.accessToken);
      setInputs({ email: '', password: '', rememberMe: false });

      navigate('/dashboard');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Something went wrong.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    inputs,
    errors,
    loading,
    showPassword,
    handleInputChange,
    handleShowPassword,
    handleRememberMe,
    handleLogin,
  };
}
