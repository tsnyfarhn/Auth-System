import { useState, type ChangeEvent } from 'react';
import { useToast } from '../contexts/Toast/ToastContext';
import { useNavigate } from 'react-router-dom';
import { RegisterAsync } from '../services/AuthService';

export function useRegister() {
  const [errors, setErrors] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [inputs, setInputs] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const { showToast } = useToast();
  const navigate = useNavigate();

  const validateForm = () => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9\s]).+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const newErrors = {
      email: '',
      password: '',
      confirmPassword: '',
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
    } else if (inputs.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters.';
      isValid = false;
    } else if (!passwordRegex.test(inputs.password)) {
      newErrors.password =
        'Password must contain at least one uppercase letter, number, and symbol.';
      isValid = false;
    }

    if (!inputs.confirmPassword.trim()) {
      newErrors.confirmPassword = 'Confirm password is required.';
      isValid = false;
    } else if (inputs.password !== inputs.confirmPassword) {
      newErrors.confirmPassword = 'Password does not match.';
      isValid = false;
    }

    setErrors(newErrors);

    return isValid;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      const result = await RegisterAsync(inputs);

      showToast(result.message, 'success');
      sessionStorage.setItem(
        'pendingVerification',
        JSON.stringify({ email: inputs.email.trim() }),
      );
      setInputs({ email: '', password: '', confirmPassword: '' });

      navigate('/verify-email');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Something went wrong.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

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

  return {
    inputs,
    errors,
    loading,
    handleRegister,
    handleInputChange,
  };
}
