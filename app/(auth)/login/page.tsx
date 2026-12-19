


import { loginAction } from "@/actions/auth.actions";
import { AuthForm } from "@/components/auth/auth-form";

export default function LoginPage() {
  return <AuthForm mode="login" action={loginAction} />;
}


