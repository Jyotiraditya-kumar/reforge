import { AuthLayout,RegisterForm,SSOSeparator,Footer,GoogleLoginButton } from "@/features/auth";

export  function Register()
{
    return (
        <AuthLayout>
            <RegisterForm></RegisterForm>
            <SSOSeparator></SSOSeparator>
            <GoogleLoginButton></GoogleLoginButton>
            <Footer parent='register'></Footer>
        </AuthLayout>
    )
}