import { useState, type ChangeEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../contexts/Toast/ToastContext';
import { ResetPasswordAsync } from '../services/AuthService';

export function useResetPassword() {
  const [inputs, setInputs] = useState({
    newPassword: '',
    confirmNewPassword: '',
  });
  const [errors, setErrors] = useState({
    newPassword: '',
    confirmNewPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();

  const { showToast } = useToast();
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

  const handleInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();

      handleResetPassword();
    }
  };

  const validateForm = () => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9\s]).+$/;
    const newErrors = {
      newPassword: '',
      confirmNewPassword: '',
    };

    let isValid = true;

    if (!inputs.newPassword.trim()) {
      newErrors.newPassword = 'Password is required.';
      isValid = false;
    } else if (inputs.newPassword.length < 8) {
      newErrors.newPassword = 'Password must be at least 8 characters.';
      isValid = false;
    } else if (!passwordRegex.test(inputs.newPassword)) {
      newErrors.newPassword =
        'Password must contain at least one uppercase letter, number, and symbol.';
      isValid = false;
    }

    if (!inputs.confirmNewPassword.trim()) {
      newErrors.confirmNewPassword = 'Confirm password is required.';
      isValid = false;
    } else if (inputs.newPassword !== inputs.confirmNewPassword) {
      newErrors.confirmNewPassword = 'Password does not match.';
      isValid = false;
    }

    setErrors(newErrors);

    return { isValid };
  };

  const validateToken = () => {
    const token = searchParams.get('token');

    if (!token) {
      showToast('Invalid or missing reset password token.', 'error');
      return { isValid: false, token: null };
    }

    return { isValid: true, token };
  };

  const handleResetPassword = async () => {
    const { isValid } = validateForm();

    if (!isValid) return;

    const { isValid: isTokenValid, token } = validateToken();

    if (!isTokenValid || !token) return;

    setLoading(true);

    try {
      const result = await ResetPasswordAsync({
        token,
        newPassword: inputs.newPassword,
        confirmNewPassword: inputs.confirmNewPassword,
      });

      showToast(result.message, 'success');

      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 2000);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed reset password.');
    } finally {
      setLoading(false);
    }
  };

  return {
    inputs,
    errors,
    loading,
    handleInputChange,
    handleInputKey,
    handleResetPassword,
  };
}
