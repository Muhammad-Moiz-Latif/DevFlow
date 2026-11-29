import { useNavigate, useSearchParams } from "react-router"
import { useAuthStore } from "../../../stores/auth-store";
import { useEffect, useState } from "react";
import type { getWorkspaceInvitationResponse } from "../../types";
import { publicApi } from "../../../lib/axios";
import { errorToast, successToast } from "../../../components/ui/CustomToasts";
import axios from "axios";
import { ConfirmRejectModal } from "./rejectInvitationWarningModal";
import { SignInRequiredState } from "./invitations-states/SignInRequiredState";
import { DifferentAccountState } from "./invitations-states/DifferentAccountState";
import { Logout } from "../api/logout";
import { NoAccountState } from "./invitations-states/NoAccountState";
import { useAcceptInvite } from "../../members/query/useAcceptInvite";
import { Loader2, X, Check } from "lucide-react";
import { AuthShell } from "../../../components/ui/AuthShell";

type InvitationDataType = {
    id: string,
    workspaceId: string,
    email: string,
    role: 'ADMIN' | 'MEMBER' | 'VIEWER',
    token: string,
    invitedBy: string,
    expiresAt: Date,
    acceptedAt: Date,
    createdAt: Date,
    workspaceName: string,
    ownerName: string,
    InvitedUserExists: boolean,
    currentEmail: string | undefined,
    userStatus: "NO_ACCOUNT" | "SAME_ACCOUNT" | "DIFFERENT_ACCOUNT";
};

const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
};

const formatRole = (role: string) => {
    return role.charAt(0) + role.slice(1).toLowerCase();
};

export const AcceptMemberInvitationModal = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const [invitationData, setInvitationData] = useState<InvitationDataType>();
    const [isLoading, setIsLoading] = useState(true);
    const clearAuth = useAuthStore((state) => state.clearAuth);
    const [isWarned, setWarning] = useState(false);
    const navigate = useNavigate();
    const { mutate, isPending } = useAcceptInvite();
    const accessToken = useAuthStore((state) => state.accessToken);

    // Redirect logic moved into an effect — navigation is a side effect,
    // it should never happen directly in the render body.
    useEffect(() => {
        if (!token && !accessToken) {
            navigate('/login');
        } else if (!token && accessToken) {
            navigate(-1);
        }
    }, [token, accessToken]);

    useEffect(() => {
        if (!token) return;

        async function getInvitationData() {
            try {
                setIsLoading(true);
                const response = await publicApi.get<getWorkspaceInvitationResponse>('/invitations/get-workspace-invitation', {
                    params: { token, accessToken }
                });
                if (response.data.success) {
                    setInvitationData(response.data.data);
                    sessionStorage.setItem('invitationToken', token!)
                };
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    if (error.status === 400) {
                        errorToast("This invitation link is invalid or has expired.");
                        setTimeout(() => {
                            if (!accessToken) {
                                navigate('/login');
                            } else if (accessToken) {
                                navigate(-1);
                            }
                        }, 1000);
                    }
                }
            } finally {
                setIsLoading(false);
            }
        }
        getInvitationData();
    }, [token]);

    // The invited member has an account , we are requresting him to login to it
    if (invitationData?.userStatus === 'SAME_ACCOUNT' && !accessToken) {
        return (
            <SignInRequiredState
                workspaceName={invitationData.workspaceName}
                onRedirect={() => navigate('/login', { state: { email: invitationData.email, fromInvite: true } })}
            />
        )
    };

    // The invited member is using a different email , ask him to log to the email we have sent him
    if (invitationData?.userStatus === 'DIFFERENT_ACCOUNT') {
        return (
            <DifferentAccountState
                invitedEmail={invitationData.email}
                invitedUserExists={invitationData.InvitedUserExists}
                currentEmail={invitationData.currentEmail}
                onLogout={async () => {
                    const { success } = await Logout();
                    if (success) {
                        clearAuth();
                        successToast("You have been logged out");
                        setTimeout(() => {
                            navigate('/login');
                        }, 1500);
                    } else {
                        errorToast("An error occurred");
                    }
                }}
            />
        )
    };

    // // The invited member has no account urge him to create an account
    if (invitationData?.userStatus === 'NO_ACCOUNT') {
        return (
            <NoAccountState
                invitedEmail={invitationData.email}
                onRedirect={() => navigate('/signup', { state: { email: invitationData.email, fromInvite: true } })}
            />
        )
    }

    const handleAccept = async () => {
        mutate(token, {
            onSuccess: (data) => {
                sessionStorage.removeItem('invitationToken');
                successToast('Redirecting to workspace');
                setTimeout(() => {
                    navigate(`/w/${data.data?.workspaceSlug}`);
                }, 1000);
            },

            onError: (error) => {
                if (axios.isAxiosError(error)) {
                    if (error.status === 400) {
                        errorToast('This invitations has expired');
                        setTimeout(() => {
                            accessToken ? navigate(-1) : navigate('/login')
                        }, 1000);
                    }
                };
            },
            onSettled: () => {
                sessionStorage.removeItem('invitationToken');
            }
        })
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background gap-2.5" role="status">
                <Loader2 className="size-4 animate-spin text-primary" strokeWidth={1.8} />
                <span className="text-[14px] text-muted-foreground">Loading invitation</span>
            </div>
        );
    }

    if (isWarned) {
        return <ConfirmRejectModal setWarning={setWarning} data={{ invitationId: invitationData?.id, workspaceId: invitationData?.workspaceId }} />
    }

    return (
        <AuthShell
            title={`Join ${invitationData?.workspaceName ?? "the workspace"}`}
            subtitle={invitationData?.ownerName ? `${invitationData.ownerName} invited you to collaborate.` : "You've been invited to collaborate."}
        >
            <div className="flex flex-col gap-6">
                <dl className="rounded-md border border-border bg-muted/40 divide-y divide-border text-[14px]">
                    <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                        <dt className="text-muted-foreground">Email</dt>
                        <dd className="font-medium text-foreground truncate">{invitationData?.email}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                        <dt className="text-muted-foreground">Your role</dt>
                        <dd className="font-medium text-foreground">{formatRole(invitationData?.role || '')}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                        <dt className="text-muted-foreground">Invited</dt>
                        <dd className="text-foreground tabular-nums">{invitationData?.createdAt ? formatDate(invitationData.createdAt) : '—'}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                        <dt className="text-muted-foreground">Expires</dt>
                        <dd className="text-foreground tabular-nums">{invitationData?.expiresAt ? formatDate(invitationData.expiresAt) : '—'}</dd>
                    </div>
                </dl>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setWarning((prev) => !prev)}
                        className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-md border border-input text-[15px] font-medium text-foreground hover:bg-accent transition-colors"
                    >
                        <X className="size-4" strokeWidth={1.8} />
                        Decline
                    </button>
                    <button
                        disabled={isPending}
                        onClick={handleAccept}
                        className="flex-1 inline-flex items-center justify-center gap-2 h-11 rounded-md bg-primary text-primary-foreground text-[15px] font-semibold hover:brightness-110 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="size-4 animate-spin" />
                                Accepting
                            </>
                        ) : (
                            <>
                                <Check className="size-4" strokeWidth={2.2} />
                                Accept invitation
                            </>
                        )}
                    </button>
                </div>
            </div>
        </AuthShell>
    );
};
