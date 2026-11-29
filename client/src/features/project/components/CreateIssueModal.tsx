import { useState, type Dispatch, type SetStateAction, useRef } from "react";
import { X, ArrowRight, Calendar, FileText, ChevronDown } from "lucide-react";
import type { createIssueType } from "../../issue/apis/createissue";
import { useCreateIssue } from "../../issue/queries/useCreateIssue";
import { errorToast, successToast } from "../../../components/ui/CustomToasts";
import { useWorkspaceMembers } from "../../members/query/useWorkspaceMembers";
import { Avatar, PriorityBadge, StatusBadge } from "../../../components/ui/badges";
import { AssigneeMenu, PriorityMenu, UnassignedMark, toBadgePriority } from "../../../components/ui/pickers";

type CreateIssueModalProps = {
    workspaceId: string;
    projectId: string;
    status: 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
    setIsCreateModalOpen: Dispatch<SetStateAction<boolean>>;
};

type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

const STATUS_TO_BADGE = {
    TODO: "todo",
    IN_PROGRESS: "progress",
    IN_REVIEW: "review",
    DONE: "done",
} as const;

const CreateIssueModal = ({
    workspaceId,
    projectId,
    status,
    setIsCreateModalOpen,
}: CreateIssueModalProps) => {
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        priority: "MEDIUM" as Priority,
        assignee_id: "",
        due_date: "",
    });
    const [errors, setErrors] = useState<{ title?: string }>({});
    const [isPriorityOpen, setIsPriorityOpen] = useState(false);
    const [isAssigneeOpen, setIsAssigneeOpen] = useState(false);
    const titleInputRef = useRef<HTMLInputElement>(null);

    const { mutate, isPending } = useCreateIssue(workspaceId, projectId);
    const { data } = useWorkspaceMembers(workspaceId);
    const members = data?.data ?? [];

    const selectedAssignee = members.find((m) => m.user.id === formData.assignee_id);

    const validateForm = (): boolean => {
        const newErrors: { title?: string } = {};

        if (!formData.title.trim()) {
            newErrors.title = "Title is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        // Clear error when user types
        if (name === 'title' && errors.title) {
            setErrors({});
        }
    };

    const handlePrioritySelect = (priority: Priority) => {
        setFormData((prev) => ({ ...prev, priority }));
        setIsPriorityOpen(false);
    };

    const handleAssigneeSelect = (assigneeId: string) => {
        setFormData((prev) => ({ ...prev, assignee_id: assigneeId }));
        setIsAssigneeOpen(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            // Focus the title input if there's an error
            if (errors.title && titleInputRef.current) {
                titleInputRef.current.focus();
            }
            return;
        }

        const payload: createIssueType = {
            workspaceId,
            projectId,
            issue: {
                title: formData.title,
                description: formData.description,
                status,
                priority: formData.priority,
                assignee_id: formData.assignee_id || undefined,
                due_date: formData.due_date ? new Date(formData.due_date) : undefined,
            },
        };

        mutate(payload, {
            onSuccess: () => {
                successToast("Created issue");
                setTimeout(() => setIsCreateModalOpen(false), 1000);
            },
            onError: () => {
                errorToast('Could not create issue');
                setTimeout(() => setIsCreateModalOpen(false), 1000);
            }
        })
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 "
                onClick={() => setIsCreateModalOpen(false)}
            />

            {/* Modal - increased width */}
            <div className="relative z-50 w-full max-w-lg bg-background border border-border/60 rounded-md shadow-[0_8px_30px_rgb(0,0,0,0.12)] max-h-[90vh] overflow-y-auto overflow-x-hidden">

                {/* Header with drafting aesthetic */}
                <div className="h-12 border-b border-border flex items-center px-4 gap-2.5">
                    <h2 className="text-[15px] font-semibold text-foreground">New issue</h2>
                    <button
                        onClick={() => setIsCreateModalOpen(false)}
                        className="ml-auto p-1 -mr-1 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label="Close"
                    >
                        <X className="size-3.5" strokeWidth={1.8} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6">
                    <div className="inline-flex items-center gap-3 mb-3 text-[12px] text-muted-foreground ">
                        <span className="w-4 h-px bg-border" />
                        {projectId.slice(0, 8).toUpperCase()}
                        <span className="w-4 h-px bg-border" />
                        <span className="text-muted-foreground">{status}</span>
                    </div>

                    <h2 className="text-[1.1rem] font-semibold leading-tight">
                        Create new issue
                    </h2>
                    <p className="text-[12.5px] text-muted-foreground mt-1 leading-relaxed">
                        Add a new task to the {status.toLowerCase().replace('_', ' ')} column.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                        {/* Title Field */}
                        <div>
                            <label className="text-[12px] text-muted-foreground block mb-1">
                                Title <span className="text-destructive/60">*</span>
                            </label>
                            <div className="relative">
                                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" strokeWidth={1.8} />
                                <input
                                    ref={titleInputRef}
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Issue title"
                                    className={`w-full h-9 pl-9 pr-3 bg-surface border rounded-md text-[13px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all ${errors.title
                                        ? 'border-destructive/60 ring-1 ring-destructive/30 focus:border-destructive/50'
                                        : 'border-border/60 focus:border-primary/50'
                                        }`}
                                />
                            </div>
                            {errors.title && (
                                <p className="text-[12px] text-destructive/80 mt-1.5 ">
                                    {errors.title}
                                </p>
                            )}
                        </div>

                        {/* Description Field */}
                        <div>
                            <label className="text-[12px] text-muted-foreground block mb-1">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Issue description (optional)"
                                rows={2}
                                className="w-full px-3 py-2 bg-surface border border-border/60 rounded-md text-[13px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all resize-none"
                            />
                        </div>

                        {/* Grid for Priority and Due Date */}
                        <div className="grid grid-cols-2 gap-3">
                            {/* Priority */}
                            <div className="relative">
                                <label className="text-[13px] font-medium text-foreground block mb-1.5">
                                    Priority
                                </label>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsPriorityOpen((prev) => !prev);
                                        setIsAssigneeOpen(false);
                                    }}
                                    aria-haspopup="listbox"
                                    aria-expanded={isPriorityOpen}
                                    className="w-full h-9 px-3 bg-surface border border-input rounded-md text-[13px] text-foreground focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring transition-colors flex items-center gap-2"
                                >
                                    <PriorityBadge priority={toBadgePriority(formData.priority)} />
                                    <ChevronDown className={`size-4 ml-auto text-muted-foreground transition-transform shrink-0 ${isPriorityOpen ? 'rotate-180' : ''}`} strokeWidth={1.8} />
                                </button>

                                {isPriorityOpen && (
                                    <PriorityMenu
                                        value={formData.priority}
                                        onSelect={handlePrioritySelect}
                                        onClose={() => setIsPriorityOpen(false)}
                                    />
                                )}
                            </div>

                            {/* Due Date Field */}
                            <div>
                                <label className="text-[12px] text-muted-foreground block mb-1">
                                    Due Date
                                </label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" strokeWidth={1.8} />
                                    <input
                                        type="date"
                                        name="due_date"
                                        value={formData.due_date}
                                        onChange={handleChange}
                                        className="w-full h-9 pl-9 pr-3 bg-surface border border-border/60 rounded-md text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Assignee */}
                        <div className="relative">
                            <label className="text-[13px] font-medium text-foreground block mb-1.5">
                                Assignee
                            </label>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsAssigneeOpen((prev) => !prev);
                                    setIsPriorityOpen(false);
                                }}
                                aria-haspopup="listbox"
                                aria-expanded={isAssigneeOpen}
                                className="w-full h-9 px-3 bg-surface border border-input rounded-md text-[13px] text-foreground focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring transition-colors flex items-center gap-2"
                            >
                                {selectedAssignee ? <Avatar name={selectedAssignee.user.name} size={20} /> : <UnassignedMark />}
                                <span className="flex-1 text-left truncate">
                                    {selectedAssignee?.user.name ?? "Unassigned"}
                                </span>
                                <ChevronDown className={`size-4 text-muted-foreground transition-transform shrink-0 ${isAssigneeOpen ? 'rotate-180' : ''}`} strokeWidth={1.8} />
                            </button>

                            {isAssigneeOpen && (
                                <AssigneeMenu
                                    members={members}
                                    value={formData.assignee_id}
                                    onSelect={handleAssigneeSelect}
                                    onClose={() => setIsAssigneeOpen(false)}
                                />
                            )}
                        </div>

                        {/* Status Display - Readonly */}
                        <div>
                            <label className="text-[12px] text-muted-foreground block mb-1">
                                Status
                            </label>
                            <div className="h-9 px-3 bg-muted/50 border border-border rounded-md flex items-center"><StatusBadge status={STATUS_TO_BADGE[status]} /></div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isPending}
                            className="group w-full h-10 mt-2 bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 inline-flex items-center justify-center gap-2 transition-all border border-primary/70 disabled:opacity-50 disabled:cursor-not-allowed rounded-md"
                        >
                            {isPending ? "Creating..." : "Create issue"}
                            {!isPending && (
                                <ArrowRight className="size-3.5 opacity-80 group-hover:translate-x-0.5 transition-transform" strokeWidth={2} />
                            )}
                        </button>
                    </form>
                </div>

            </div>
        </div>
    );
};

export default CreateIssueModal;