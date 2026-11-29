import { Link } from "react-router";
import { AuthShell, Divider } from "../../components/ui/AuthShell";
import { SignUpForm } from "../../features/auth/components/signup-form";
import GoogleLoginButton from "../../utils/googleLoginButton";

export function SignupPage() {

    return (
        <AuthShell
            title="Create your account"
            subtitle="Start collaborating with your team in minutes."
        >
            <GoogleLoginButton label="Continue with Google" />
            <Divider text="or" />

            <SignUpForm />

            <p className="text-[14px] text-muted-foreground text-center mt-6">
                Already have an account?{" "}
                <Link
                    to="/login"
                    className="text-foreground font-medium underline underline-offset-4 decoration-border hover:decoration-foreground transition-colors"
                >
                    Sign in
                </Link>
            </p>
        </AuthShell>
    );
}