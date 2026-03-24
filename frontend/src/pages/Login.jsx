import { AuthLayout,LoginForm,SSOSeparator,Footer,GoogleLoginButton } from "@/features/auth";

export  function Login()
{
    return (
        <AuthLayout>
            <LoginForm ></LoginForm>
            <SSOSeparator></SSOSeparator>
            <GoogleLoginButton></GoogleLoginButton>
            <Footer parent="login"></Footer>
        </AuthLayout>
    )
}