import {UserNameField} from './UserNameField'
import {PasswordField} from './PasswordField'
import {SubmitButton} from './SubmitButton'
import { useNavigate } from 'react-router-dom';
import {useAuth} from '@/context/AuthContext'
import {useState} from 'react'
import { Error } from './Error';
export  function LoginForm() {

  const [error,setError]=useState('')
    const [formData,setFormData]=useState({username:'',password:''})

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLoginSuccess = (userInfo) => {
    const landingPath = userInfo?.preferences?.landing_page?.landing_path || '/hub';
    navigate(landingPath);
  };
  
  const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
      if (error) setError(''); 
    };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userInfo = await login(formData.username, formData.password);
    if (!userInfo) {
      setError("Verification Failed. Please check Username and Password");
      console.log('Error Set')
    } else {
      handleLoginSuccess(userInfo);
    }
  };
    return (
      <>{error && <Error error={error}></Error>}
        <form onSubmit={handleSubmit} className="space-y-4">
            <UserNameField name='username' value={formData.username} onChange={handleInputChange}></UserNameField>
            <PasswordField name='password' value={formData.password} onChange={handleInputChange} enableShowPassword={true}></PasswordField>
            <SubmitButton text={"Sign In"} color={'indigo'}></SubmitButton>
        </form>
        </>
        )
}