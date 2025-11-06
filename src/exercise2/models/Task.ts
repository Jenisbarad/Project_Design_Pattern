import { logger } from '../../utils/Logger';

export enum Priority {
    HIGH = 'high',
    MEDIUM = 'medium',
    LOW = 'low'
}

export enum TaskStatus {
    NOT_STARTED = 'not_started',
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed'
}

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
        description: string,
        priority: Priority,
        startTime: Date,
        endTime: Date
    ) {
        this.id = `TASK-${Task.taskCounter++}`;
        this.title = title;
        this.description = description;
        this.startTime = startTime;
        this.endTime = endTime;
        this.priority = priority;
        this.status = TaskStatus.NOT_STARTED;

        this.validateTask();
    }

    public markAsCompleted(): void {
        this.status = TaskStatus.COMPLETED;
        logger.info(`Task ${this.id} marked as completed`);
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

    public update(data: Partial<TaskData>): void {
        if (data.title !== undefined) this.title = data.title;
        if (data.description !== undefined) this.description = data.description;
        if (data.startTime !== undefined) this.startTime = data.startTime;
        if (data.endTime !== undefined) this.endTime = data.endTime;
        if (data.priority !== undefined) this.priority = data.priority;
        if (data.status !== undefined) this.status = data.status;
        
        this.validateTask();
    }

    public overlaps(other: Task): boolean {
        return this.startTime < other.endTime && other.startTime < this.endTime;
    }
}