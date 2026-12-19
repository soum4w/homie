


import { signupAction } from "@/actions/auth.actions";
import { AuthForm } from "@/components/auth/auth-form";

export default function SignupPage() {
  return <AuthForm mode="signup" action={signupAction} />;
}

