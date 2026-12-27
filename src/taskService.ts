import type {Task} from './task.ts';

type TaskActionResult =
    | { success: true; task: Task; message: string }
    | { success: false; message: string };

export function createTask(title: string, description: string, dueAt: string) : Task {
    
    if (!title.trim()) {
        throw new Error("Missing task title.");
    }

    if (!description.trim()) {
        throw new Error("Missing task description.");
    }

    if (!dueAt.trim()) {
        throw new Error("Missing task due date.");
    } else if (Number.isNaN(Date.parse(dueAt))) {
        throw new Error("Invalid due date format.");
    }
    
    return {
            id: crypto.randomUUID(),
            title: title.trim(),
            description: description.trim(),
            status: "NotStarted",
            createdAt: new Date().toISOString(),
            dueAt: dueAt.trim(),
            isReopenedTask: false,
    };
}

export function startTask(task: Task) : TaskActionResult {
    if (task.status === "NotStarted") {
        return {
            task: {
                ...task,
                status: "InProgress",
                startedAt: new Date().toISOString(),
            },
            message: "Started task successfully.",
            success: true,
        };
    }
    
    if (task.status === "InProgress") {
        return {
            message: "Task already started.",
            success: false,
        }
    }
    
    if (task.status === "Completed") {
        return {
            message: "Task already completed.",
            success: false,
        }
    }
    
    return assertNever(task.status);
}

export function completeTask(task: Task): TaskActionResult {
    if (task.status === "InProgress") {
        return {
            task: {
                ...task,
                status: "Completed",
                completedAt: new Date().toISOString(),
            },
            message: "Completed task successfully.",
            success: true,
        };
    }

    if (task.status === "NotStarted") {
        return {
            message: "Task hasn't ever been started.",
            success: false,
        }
    }

    if (task.status === "Completed") {
        return {
            message: "Task already completed.",
            success: false,
        }
    }

    return assertNever(task.status);
}

export function reopenTask(task: Task): TaskActionResult {
    if (task.status === "Completed") {
        const { completedAt: _completedAt, ...restOfProperties } = task;
        return {
            task: {
                ...restOfProperties,
                status: "InProgress",
                isReopenedTask: true,
            },
            message: "Reopened task successfully.",
            success: true,
        };
    }

    if (task.status === "InProgress") {
        return {
            message: "Task already started.",
            success: false,
        }
    }

    if (task.status === "NotStarted") {
        return {
            message: "Task hasn't ever been started.",
            success: false,
        }
    }
 
    return assertNever(task.status);
}

function assertNever(value: never): never {
    throw new Error(`Fatal Error: Unexpected status: ${value}`);
}

/*const displayDate = new Intl.DateTimeFormat(
    "en-GB",
    {
        dateStyle: "medium",
        timeStyle: "short"
    }
).format(new Date(task.createdAt));*/