import { Link, useParams } from "react-router";
import { useCurrentWorkspace } from "../../workspace/query/useCurrentWorkspace";
import { useAllProjects } from "../query/useAllProjects";
import { Loader2, Plus, Layers, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { CreateProjectModal } from "./createProject";
import { StatusStation } from "../../../components/ui/badges";

type ProjectType = {
    id: string;
    workspace_id: string;
    name: string;
    description: string;
    slug: string;
    status: "Active" | "Archived";
    created_by: string;
    created_at: Date;
    updated_at: Date;
};

export const ProjectPage = () => {
    const { workspaceSlug } = useParams();
    const { data: workspaceData, isPending } = useCurrentWorkspace(workspaceSlug!);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const { data: projectsData, isPending: pendingProjects } = useAllProjects(workspaceData?.data?.id!);

    const { projects, activeCount, archivedCount } = useMemo(() => {
        const list = (projectsData?.data ?? []) as ProjectType[];
        const active = list.filter((p) => p.status === "Active").length;
        return { projects: list, activeCount: active, archivedCount: list.length - active };
    }, [projectsData?.data]);

    if (isPending || pendingProjects || !workspaceData?.data) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center gap-2.5" role="status">
                <Loader2 className="size-4 animate-spin text-primary" strokeWidth={1.8} />
                <span className="text-[13px] text-muted-foreground">Loading projects</span>
            </div>
        );
    }

    const canCreate = workspaceData.data.yourRole !== "VIEWER";

    return (
        <div className="max-w-[1100px] mx-auto flex flex-col gap-6">
            {isCreateModalOpen && (
                <CreateProjectModal setIsCreateModalOpen={setIsCreateModalOpen} workspaceId={workspaceData.data.id} />
            )}

            <header className="flex items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">Projects</h1>
                    <p className="mt-1 text-[14px] text-muted-foreground tabular-nums">
                        {activeCount} active{archivedCount > 0 && <>, {archivedCount} archived</>}
                    </p>
                </div>

                {canCreate && (
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-primary text-primary-foreground text-[13px] font-semibold hover:brightness-110 transition shrink-0"
                    >
                        <Plus className="size-4" strokeWidth={2} />
                        New project
                    </button>
                )}
            </header>

            {projects.length > 0 ? (
                <ul className="border border-border rounded-md bg-card divide-y divide-border">
                    {projects.map((project) => (
                        <li key={project.id}>
                            <ProjectRow project={project} />
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 gap-1.5 border border-dashed border-border rounded-md text-center px-4">
                    <Layers className="size-6 text-muted-foreground" strokeWidth={1.5} />
                    <p className="text-[14px] font-semibold text-foreground">No projects yet</p>
                    <p className="text-[13px] text-muted-foreground">Projects hold the issues your team works on.</p>
                    {canCreate && (
                        <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="mt-4 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-primary text-primary-foreground text-[13px] font-semibold hover:brightness-110 transition"
                        >
                            <Plus className="size-4" strokeWidth={2} />
                            Create the first project
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

function ProjectRow({ project }: { project: ProjectType }) {
    const isActive = project.status === "Active";

    return (
        <Link
            to={project.slug}
            className="group flex items-center gap-4 px-4 py-3.5 hover:bg-accent/60 transition-colors"
        >
            <span title={isActive ? "Active" : "Archived"}>
                <StatusStation status={isActive ? "progress" : "done"} className="size-4" />
                <span className="sr-only">{isActive ? "Active" : "Archived"}</span>
            </span>

            <div className="min-w-0 flex-1">
                <h3 className={`text-[14px] font-semibold truncate ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                    {project.name}
                </h3>
                <p className="text-[13px] text-muted-foreground truncate">
                    {project.description || "No description"}
                </p>
            </div>

            <span className="hidden sm:block text-[13px] text-muted-foreground tabular-nums shrink-0">
                Created {new Date(project.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </span>

            <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" strokeWidth={1.8} />
        </Link>
    );
}
