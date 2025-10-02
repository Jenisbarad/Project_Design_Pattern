export enum Priority {
    LOW = 'Low',
    MEDIUM = 'Medium',
    HIGH = 'High'
}

export enum TaskStatus {
    PENDING = 'Pending',
    IN_PROGRESS = 'In Progress',
    COMPLETED = 'Completed',
    CANCELLED = 'Cancelled'
}

export interface TaskData {
    description: string;
    startTime: string;
    endTime: string;
    priority: Priority;
}

export class Task {
    private static taskCounter: number = 1;

    private id: number;
    private description: string;
    private startTime: Date;
    private endTime: Date;
    private priority: Priority;
    private status: TaskStatus;
    private createdAt: Date;
    private updatedAt: Date;

    constructor(description: string, startTime: string, endTime: string, priority: Priority) {
        this.id = Task.taskCounter++;
        this.description = description;
        this.startTime = this.parseTime(startTime);
        this.endTime = this.parseTime(endTime);
        this.priority = priority;
        this.status = TaskStatus.PENDING;
        this.createdAt = new Date();
        this.updatedAt = new Date();

        this.validateTask();
    }

    private parseTime(timeString: string): Date {
        // Expected format: "HH:MM" (24-hour format)
        const timeRegex = /^([0-1]?[0-9]|2[0-3]):([0-5][0-9])$/;

        if (!timeRegex.test(timeString)) {
            throw new Error(`Invalid time format: ${timeString}. Expected format: HH:MM`);
        }

        const [hours, minutes] = timeString.split(':').map(num => parseInt(num, 10));

        if (hours < 0 || hours > 23) {
            throw new Error(`Invalid hour: ${hours}. Must be between 0 and 23`);
        }

        if (minutes < 0 || minutes > 59) {
            throw new Error(`Invalid minutes: ${minutes}. Must be between 0 and 59`);
        }

        const date = new Date();
        date.setHours(hours, minutes, 0, 0);
        return date;
    }

    private validateTask(): void {
        if (!this.description || this.description.trim().length === 0) {
            throw new Error('Task description cannot be empty');
        }

        if (this.description.length > 200) {
            throw new Error('Task description cannot exceed 200 characters');
        }

        if (this.startTime >= this.endTime) {
            throw new Error('Start time must be before end time');
        }

        const durationMinutes = this.getDurationMinutes();
        if (durationMinutes < 5) {
            throw new Error('Task duration must be at least 5 minutes');
        }

        if (durationMinutes > 480) { // 8 hours
            throw new Error('Task duration cannot exceed 8 hours');
        }
    }

    public getId(): number {
        return this.id;
    }

    public getDescription(): string {
        return this.description;
    }

    public setDescription(description: string): void {
        if (!description || description.trim().length === 0) {
            throw new Error('Task description cannot be empty');
        }
        if (description.length > 200) {
            throw new Error('Task description cannot exceed 200 characters');
        }

        this.description = description;
        this.updatedAt = new Date();
    }

    public getStartTime(): Date {
        return new Date(this.startTime);
    }

    public getEndTime(): Date {
        return new Date(this.endTime);
    }

    public getStartTimeString(): string {
        return this.formatTime(this.startTime);
    }

    public getEndTimeString(): string {
        return this.formatTime(this.endTime);
    }

    private formatTime(date: Date): string {
        return date.toTimeString().substring(0, 5);
    }

    public getPriority(): Priority {
        return this.priority;
    }

    public setPriority(priority: Priority): void {
        this.priority = priority;
        this.updatedAt = new Date();
    }

    public getStatus(): TaskStatus {
        return this.status;
    }

    public setStatus(status: TaskStatus): void {
        this.status = status;
        this.updatedAt = new Date();
    }

    public getCreatedAt(): Date {
        return new Date(this.createdAt);
    }

    public getUpdatedAt(): Date {
        return new Date(this.updatedAt);
    }

    public getDurationMinutes(): number {
        return Math.floor((this.endTime.getTime() - this.startTime.getTime()) / (1000 * 60));
    }

    public getDurationString(): string {
        const minutes = this.getDurationMinutes();
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;

        if (hours === 0) {
            return `${mins}m`;
        } else if (mins === 0) {
            return `${hours}h`;
        } else {
            return `${hours}h ${mins}m`;
        }
    }

    public overlapsWith(other: Task): boolean {
        return !(this.endTime <= other.startTime || this.startTime >= other.endTime);
    }

    public isActive(): boolean {
        return this.status === TaskStatus.PENDING || this.status === TaskStatus.IN_PROGRESS;
    }

    public markCompleted(): void {
        if (this.status === TaskStatus.COMPLETED) {
            throw new Error('Task is already completed');
        }
        if (this.status === TaskStatus.CANCELLED) {
            throw new Error('Cannot complete a cancelled task');
        }

        this.status = TaskStatus.COMPLETED;
        this.updatedAt = new Date();
    }

    public markInProgress(): void {
        if (this.status === TaskStatus.COMPLETED) {
            throw new Error('Cannot modify a completed task');
        }
        if (this.status === TaskStatus.CANCELLED) {
            throw new Error('Cannot modify a cancelled task');
        }

        this.status = TaskStatus.IN_PROGRESS;
        this.updatedAt = new Date();
    }

    public cancel(): void {
        if (this.status === TaskStatus.COMPLETED) {
            throw new Error('Cannot cancel a completed task');
        }

        this.status = TaskStatus.CANCELLED;
        this.updatedAt = new Date();
    }

    public toString(): string {
        const statusIcon = this.getStatusIcon();
        const priorityIcon = this.getPriorityIcon();

        return `${statusIcon} [${this.id}] ${this.getStartTimeString()}-${this.getEndTimeString()}: ${this.description} ${priorityIcon} (${this.getDurationString()})`;
    }

    private getStatusIcon(): string {
        switch (this.status) {
            case TaskStatus.PENDING: return '⏳';
            case TaskStatus.IN_PROGRESS: return '🚀';
            case TaskStatus.COMPLETED: return '✅';
            case TaskStatus.CANCELLED: return '❌';
            default: return '❓';
        }
    }

    private getPriorityIcon(): string {
        switch (this.priority) {
            case Priority.HIGH: return '🔴';
            case Priority.MEDIUM: return '🟡';
            case Priority.LOW: return '🟢';
            default: return '⚪';
        }
    }

    public toJSON(): any {
        return {
            id: this.id,
            description: this.description,
            startTime: this.getStartTimeString(),
            endTime: this.getEndTimeString(),
            priority: this.priority,
            status: this.status,
            duration: this.getDurationString(),
            createdAt: this.createdAt.toISOString(),
            updatedAt: this.updatedAt.toISOString()
        };
    }

    public static resetCounter(): void {
        Task.taskCounter = 1;
    }
}