export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'completed';

export interface TaskData {
    id: string;
    title: string;
    description: string;
    startTime: Date;
    endTime: Date;
    priority: Priority;
    status: TaskStatus;
}

export class Task implements TaskData {
    private static taskCounter: number = 1;

    public readonly id: string;
    public title: string;
    public description: string;
    public startTime: Date;
    public endTime: Date;
    public priority: Priority;
    public status: TaskStatus;

    constructor(
        title: string,
        priority: Priority,
        startTime: Date,
        endTime: Date,
        description: string = ''
    ) {
        this.id = `TASK-${Task.taskCounter++}`;
        this.title = title;
        this.description = description;
        this.startTime = startTime;
        this.endTime = endTime;
        this.priority = priority;
        this.status = 'pending';

        this.validateTask();
    }

    private validateTask(): void {
        if (!this.title || this.title.trim().length === 0) {
            throw new Error('Task title cannot be empty');
        }

        if (this.title.length > 100) {
            throw new Error('Task title cannot exceed 100 characters');
        }

        if (this.description.length > 500) {
            throw new Error('Task description cannot exceed 500 characters');
        }

        if (isNaN(this.startTime.getTime()) || isNaN(this.endTime.getTime())) {
            throw new Error('Invalid date format');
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

    public getDurationMinutes(): number {
        return Math.floor((this.endTime.getTime() - this.startTime.getTime()) / (1000 * 60));
    }

    public getDurationHours(): number {
        return this.getDurationMinutes() / 60;
    }

    public markAsCompleted(): void {
        this.status = 'completed';
    }

    public overlaps(other: Task): boolean {
        return this.startTime < other.endTime && other.startTime < this.endTime;
    }

    public update(data: Partial<TaskData>): void {
        if (data.title !== undefined) this.title = data.title;
        if (data.description !== undefined) this.description = data.description;
        if (data.startTime !== undefined) this.startTime = data.startTime;
        if (data.endTime !== undefined) this.endTime = data.endTime;
        if (data.priority !== undefined) this.priority = data.priority;
        if (data.status !== undefined) this.status = data.status;
        
        this.validateTask();
    }

    public toJSON(): TaskData {
        return {
            id: this.id,
            title: this.title,
            description: this.description,
            startTime: this.startTime,
            endTime: this.endTime,
            priority: this.priority,
            status: this.status
        };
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
        // Human-readable, emoji-free representation
        return `[${this.status}] [${this.id}] ${this.getStartTimeString()}-${this.getEndTimeString()}: ${this.description} [Priority: ${this.priority}] (${this.getDurationString()})`;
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