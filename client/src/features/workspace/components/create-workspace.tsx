import { useState } from "react";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";
import { useCreateWorkspace } from "../query/useCreateWorkspace";
import { errorToast, successToast } from "../../../components/ui/CustomToasts";
import { GeneralLoader } from "../../../utils/loader";
import { AuthShell } from "../../../components/ui/AuthShell";

const fieldClass =
    "h-11 w-full rounded-md border border-input bg-surface px-3.5 text-[15px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-colors";

export function CreateWorkspace() {
    const [name, setName] = useState("");
    const [slug, setSlug] = useState("");

    const { mutate, isPending } = useCreateWorkspace();
    const navigate = useNavigate();

    const handleNameChange = (v: string) => {
        setName(v);
        setSlug(
            v
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "")
        );
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!slug) return;

        mutate(name, {
            onSuccess: () => {
                successToast("Workspace created!");
                setTimeout(() => {
                    navigate(`/w/${slug}`);
                }, 1000);
            },
            onError: () => errorToast("Could not create workspace"),
        });
    };

    if (isPending) {
        return <GeneralLoader label="Creating your workspace" />;
    }

    return (
        <AuthShell title="Create your workspace" subtitle="Give your team somewhere to plan and move work together.">
            <form onSubmit={submit} className="flex flex-col gap-5">
                <div>
                    <label htmlFor="workspace-name" className="block text-[14px] font-medium text-foreground mb-1.5">
                        Workspace name
                    </label>
                    <input
                        id="workspace-name"
                        value={name}
                        onChange={(e) => handleNameChange(e.target.value)}
                        placeholder="Acme Corp"
                        autoComplete="organization"
                        className={fieldClass}
                    />
                </div>

                <div>
                    <label htmlFor="workspace-slug" className="block text-[14px] font-medium text-foreground mb-1.5">
                        Workspace address
                    </label>
                    <div className="flex h-11 rounded-md border border-input bg-surface focus-within:border-ring focus-within:ring-1 focus-within:ring-ring transition-colors overflow-hidden">
                        <span className="flex shrink-0 items-center border-r border-input bg-muted/60 px-3 text-[14px] text-muted-foreground">
                            /w/
                        </span>
                        <input
                            id="workspace-slug"
                            value={slug}
                            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                            placeholder="acme"
                            autoComplete="off"
                            className="min-w-0 flex-1 bg-transparent px-3 text-[15px] text-foreground placeholder:text-muted-foreground focus:outline-none"
                        />
                    </div>
                    <p className="mt-1.5 text-[13px] text-muted-foreground">
                        Your team opens the workspace at <span className="text-foreground">/w/{slug || "your-workspace"}</span>.
                    </p>
                </div>

                <button
                    type="submit"
                    disabled={!slug}
                    className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-md bg-primary text-primary-foreground text-[15px] font-semibold hover:brightness-110 transition disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Create workspace
                    <ArrowRight className="size-4" strokeWidth={2} />
                </button>

                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center justify-center gap-1.5 text-[14px] text-muted-foreground hover:text-foreground transition-colors"
                >
                    <ArrowLeft className="size-3.5" strokeWidth={1.8} />
                    Go back
                </button>
            </form>
        </AuthShell>
    );
}
