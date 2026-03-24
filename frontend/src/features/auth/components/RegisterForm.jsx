import { UserNameField } from './UserNameField'
import { PasswordField } from './PasswordField'
import { SubmitButton } from './SubmitButton'
import { useNavigate } from 'react-router-dom';
import { registerUser } from '@/services/api';
import { Error } from './Error';
import { useAuth } from '@/context/AuthContext'
import { useState } from 'react'
export function RegisterForm() {
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '' });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(''); 
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (error) setError(''); 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      setError("Security Mismatch: Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await registerUser({ username: form.email, password: form.password });
      navigate('/login', { state: { message: 'Identity Established! Please sign in.' } });
    } catch (err) {
      setError("Registration failed. This email may already be registered.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <>{error && (
      <Error error={error}></Error>
    )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <UserNameField name='email' value={form.email} onChange={handleInputChange}></UserNameField>
        <PasswordField name='password' value={form.password} onChange={handleInputChange} ></PasswordField>
        <PasswordField name='confirmPassword' value={form.confirmPassword} onChange={handleInputChange} enableShowPassword={true}></PasswordField>
        <SubmitButton text={"Register"} isloading={{loading:loading,text:"Establishing Identity..."}} color={'emerald'}></SubmitButton>
      </form></>)
}