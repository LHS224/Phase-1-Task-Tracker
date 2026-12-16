export type TaskStatus = "NotStarted" | "InProgress" | "Completed";

export interface Task {
    id: string;
    title: string;
    description: string;
    status: TaskStatus;
    createdAt: string;
    startedAt?: string;
    completedAt?: string;
    dueAt: string;
    isReopenedTask: boolean;
}
