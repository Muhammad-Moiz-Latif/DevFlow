import { Link } from "react-router";
import { AuthShell, Divider } from "../../components/ui/AuthShell";
import { LoginForm } from "../../features/auth/components/login-form";
import GoogleLoginButton from "../../utils/googleLoginButton";


export function LoginPage() {

    return (
        <AuthShell
            title="Welcome back"
            subtitle="Sign in to continue to your workspace."
        >
            <GoogleLoginButton label="Continue with Google" />
            <Divider text="or" />

            <LoginForm />

            <p className="text-[14px] text-muted-foreground text-center mt-6">
                Don't have an account?{" "}
                <Link to="/signup" className="text-foreground font-medium underline underline-offset-4 decoration-border hover:decoration-foreground transition-colors"
                >
                    Create one
                </Link>
            </p>
        </AuthShell>
    );
}
