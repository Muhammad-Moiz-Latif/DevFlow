import { useRef, useState } from "react";
import { ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { useVerifyEmail } from "../query/useVerifyEmail";
import { errorToast, successToast } from "../../../components/ui/CustomToasts";
import axios from "axios";
import { AuthShell } from "../../../components/ui/AuthShell";
import { publicApi } from "../../../lib/axios";

const OTP_LENGTH = 6;

export default function VerifyEmail() {
    const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
    const location = useLocation();
    const { mutate, isPending } = useVerifyEmail();
    const invitationToken = sessionStorage.getItem('invitationToken');
    const userId = location.state?.userId ?? sessionStorage.getItem('pendingVerificationUserId');
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
    const navigate = useNavigate();

    const updateDigit = (value: string, index: number) => {
        if (!/^\d?$/.test(value)) {
            return;
        }

        const nextOtp = [...otp];
        nextOtp[index] = value;
        setOtp(nextOtp);

        if (value && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleBackspace = (
        event: React.KeyboardEvent<HTMLInputElement>,
        index: number,
    ) => {
        if (event.key !== "Backspace") {
            return;
        }

        if (!otp[index] && index > 0) {
            const nextOtp = [...otp];
            nextOtp[index - 1] = "";
            setOtp(nextOtp);
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
        event.preventDefault();
        const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
        if (!pasted) {
            return;
        }

        const nextOtp = Array(OTP_LENGTH).fill("");
        pasted.split("").forEach((digit, idx) => {
            nextOtp[idx] = digit;
        });

        setOtp(nextOtp);
        inputRefs.current[Math.min(pasted.length, OTP_LENGTH) - 1]?.focus();
    };

    const isComplete = otp.every((digit) => digit.length === 1);

    function handleVerification() {
        mutate({ otp: otp.join(""), userId }, {
            onSuccess: (response) => {
                if (response.success) {
                    sessionStorage.removeItem('pendingVerificationUserId');
                    successToast("Email verified successfully! Please log in.");
                    setTimeout(() => {
                        navigate('/login', { state: { fromInvite: invitationToken ? true : false } });
                    }, 1000);
                };
            },
            onError: (error: Error) => {
                if (axios.isAxiosError(error)) {
                    console.error(error);
                    errorToast(error.response?.data.message || "Something went wrong")
                }
            }
        })
    };

    const [isResending, setIsResending] = useState(false);

    async function handleResend() {
        if (!userId) {
            errorToast("We could not find your sign-up. Please start again.");
            return;
        }
        try {
            setIsResending(true);
            await publicApi.post("/auth/resend-verification", { userId, type: "EMAIL_VERIFICATION" });
            successToast("A new code is on its way.");
        } catch (error) {
            errorToast(axios.isAxiosError(error) ? error.response?.data?.message || "Could not resend the code" : "Could not resend the code");
        } finally {
            setIsResending(false);
        }
    }

    return (
        <AuthShell title="Verify your email" subtitle="Enter the 6-digit code we sent to your inbox.">
            <div className="flex flex-col gap-5">
                <div className="flex items-center gap-2" role="group" aria-label="6-digit verification code">
                    {otp.map((digit, index) => (
                        <input
                            key={index}
                            ref={(el) => {
                                inputRefs.current[index] = el;
                            }}
                            value={digit}
                            onChange={(event) => updateDigit(event.target.value, index)}
                            onKeyDown={(event) => handleBackspace(event, index)}
                            onPaste={handlePaste}
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={1}
                            aria-label={`Digit ${index + 1}`}
                            className="h-12 flex-1 min-w-0 rounded-md border border-input bg-surface text-center text-[20px] font-semibold text-foreground outline-none transition-colors focus:border-ring focus:ring-1 focus:ring-ring"
                        />
                    ))}
                </div>

                <button
                    onClick={handleVerification}
                    type="button"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground h-11 text-[15px] font-semibold hover:brightness-110 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!isComplete || isPending}
                >
                    {isPending ? (
                        <>
                            <Loader2 className="size-4 animate-spin" />
                            Verifying
                        </>
                    ) : (
                        <>
                            Verify code
                            <ArrowRight className="size-4" strokeWidth={2} />
                        </>
                    )}
                </button>

                <div className="flex items-center justify-between text-[14px] text-muted-foreground">
                    <span>
                        Didn't get it?{" "}
                        <button
                            type="button"
                            onClick={handleResend}
                            disabled={isPending || isResending}
                            className="font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isResending ? "Sending" : "Resend code"}
                        </button>
                    </span>
                    <button
                        onClick={() => navigate('/signup')}
                        className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
                    >
                        <ArrowLeft className="size-3.5" strokeWidth={1.8} />
                        Go back
                    </button>
                </div>
            </div>
        </AuthShell>
    );
}
