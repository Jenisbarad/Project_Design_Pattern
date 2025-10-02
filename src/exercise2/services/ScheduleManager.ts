import { Task, Priority, TaskStatus } from '../models/Task';
import { TaskFactory, TaskType } from '../factories/TaskFactory';
import {
    ScheduleObserver,
    ScheduleEvent,
    ScheduleEventType,
    ConflictDetector,
    NotificationCenter,
    ScheduleAnalyzer
} from '../observers/ScheduleObservers';
import { logger } from '../../utils/Logger';

export interface TaskFilter {
    priority?: Priority;
    status?: TaskStatus;
    startTime?: string;
    endTime?: string;
}

export class ScheduleManager {
    private static instance: ScheduleManager;
    private tasks: Map<number, Task>;
    private observers: ScheduleObserver[];
    private taskFactory: TaskFactory;

    private constructor() {
        this.tasks = new Map();
        this.observers = [];
        this.taskFactory = TaskFactory.getInstance();

        // Initialize default observers
        this.addObserver(new ConflictDetector());
        this.addObserver(new NotificationCenter());
        this.addObserver(new ScheduleAnalyzer());

        logger.info('ScheduleManager singleton instance created');
    }

    public static getInstance(): ScheduleManager {
        if (!ScheduleManager.instance) {
            ScheduleManager.instance = new ScheduleManager();
        }
        return ScheduleManager.instance;
    }

    // Observer pattern methods
    public addObserver(observer: ScheduleObserver): void {
        this.observers.push(observer);
        logger.info(`Observer added: ${observer.getObserverName()}`);
    }

    public removeObserver(observer: ScheduleObserver): void {
        const index = this.observers.indexOf(observer);
        if (index > -1) {
            this.observers.splice(index, 1);
            logger.info(`Observer removed: ${observer.getObserverName()}`);
        }
    }

    private notifyObservers(event: ScheduleEvent): void {
        this.observers.forEach(observer => {
            try {
                observer.update(event);
            } catch (error) {
                logger.error(`Error notifying observer ${observer.getObserverName()}: ${error}`);
            }
        });
    }

    // Task management methods
    public addTask(description: string, startTime: string, endTime: string, priority: Priority): Task {
        try {
            // Validate input
            this.validateTaskInput(description, startTime, endTime, priority);

            // Create task using factory
            const task = this.taskFactory.createTask({
                description: description.trim(),
                startTime,
                endTime,
                priority
            });

            // Check for conflicts
            const conflicts = this.findConflictingTasks(task);

            // Add task to collection
            this.tasks.set(task.getId(), task);

            // Notify observers
            const event: ScheduleEvent = {
                type: ScheduleEventType.TASK_ADDED,
                task,
                conflictingTasks: conflicts,
                message: conflicts.length > 0
                    ? `Task added with ${conflicts.length} conflict(s)`
                    : 'Task added successfully',
                timestamp: new Date()
            };

            this.notifyObservers(event);

            // If there are conflicts, notify about them separately
            if (conflicts.length > 0) {
                const conflictEvent: ScheduleEvent = {
                    type: ScheduleEventType.CONFLICT_DETECTED,
                    task,
                    conflictingTasks: conflicts,
                    message: `Task "${description}" conflicts with ${conflicts.length} existing task(s)`,
                    timestamp: new Date()
                };
                this.notifyObservers(conflictEvent);
            }

            logger.info(`Task added: ID ${task.getId()}, conflicts: ${conflicts.length}`);
            return task;

        } catch (error) {
            logger.error(`Error adding task: ${error}`);
            throw new Error(`Failed to add task: ${error}`);
        }
    }

    public addTaskFromTemplate(type: TaskType, templateIndex: number, startTime: string): Task {
        try {
            const task = this.taskFactory.createTaskFromTemplate(type, templateIndex, startTime);

            const conflicts = this.findConflictingTasks(task);
            this.tasks.set(task.getId(), task);

            const event: ScheduleEvent = {
                type: ScheduleEventType.TASK_ADDED,
                task,
                conflictingTasks: conflicts,
                message: `Template task added${conflicts.length > 0 ? ` with ${conflicts.length} conflict(s)` : ''}`,
                timestamp: new Date()
            };

            this.notifyObservers(event);

            if (conflicts.length > 0) {
                const conflictEvent: ScheduleEvent = {
                    type: ScheduleEventType.CONFLICT_DETECTED,
                    task,
                    conflictingTasks: conflicts,
                    message: `Template task conflicts with ${conflicts.length} existing task(s)`,
                    timestamp: new Date()
                };
                this.notifyObservers(conflictEvent);
            }

            return task;

        } catch (error) {
            logger.error(`Error adding task from template: ${error}`);
            throw error;
        }
    }

    public removeTask(taskId: number): boolean {
        try {
            const task = this.tasks.get(taskId);
            if (!task) {
                throw new Error(`Task not found: ID ${taskId}`);
            }

            this.tasks.delete(taskId);

            const event: ScheduleEvent = {
                type: ScheduleEventType.TASK_REMOVED,
                task,
                message: `Task "${task.getDescription()}" removed`,
                timestamp: new Date()
            };

            this.notifyObservers(event);
            logger.info(`Task removed: ID ${taskId}`);

            return true;

        } catch (error) {
            logger.error(`Error removing task: ${error}`);
            throw error;
        }
    }

    public removeTaskByDescription(description: string): boolean {
        const task = this.findTaskByDescription(description);
        if (!task) {
            throw new Error(`Task not found: "${description}"`);
        }
        return this.removeTask(task.getId());
    }

    public updateTask(taskId: number, updates: Partial<{
        description: string;
        priority: Priority;
        status: TaskStatus;
    }>): Task {
        try {
            const task = this.tasks.get(taskId);
            if (!task) {
                throw new Error(`Task not found: ID ${taskId}`);
            }

            // Apply updates
            if (updates.description !== undefined) {
                task.setDescription(updates.description);
            }
            if (updates.priority !== undefined) {
                task.setPriority(updates.priority);
            }
            if (updates.status !== undefined) {
                task.setStatus(updates.status);
            }

            const event: ScheduleEvent = {
                type: ScheduleEventType.TASK_UPDATED,
                task,
                message: `Task "${task.getDescription()}" updated`,
                timestamp: new Date()
            };

            this.notifyObservers(event);
            logger.info(`Task updated: ID ${taskId}`);

            return task;

        } catch (error) {
            logger.error(`Error updating task: ${error}`);
            throw error;
        }
    }

    // Query methods
    public viewAllTasks(): Task[] {
        const allTasks = Array.from(this.tasks.values());
        return allTasks.sort((a, b) => a.getStartTime().getTime() - b.getStartTime().getTime());
    }

    public viewTasksByPriority(priority: Priority): Task[] {
        return this.viewAllTasks().filter(task => task.getPriority() === priority);
    }

    public viewTasksByStatus(status: TaskStatus): Task[] {
        return this.viewAllTasks().filter(task => task.getStatus() === status);
    }

    public getTaskById(taskId: number): Task | undefined {
        return this.tasks.get(taskId);
    }

    public findTaskByDescription(description: string): Task | undefined {
        return Array.from(this.tasks.values())
            .find(task => task.getDescription().toLowerCase().includes(description.toLowerCase()));
    }

    public getTasksInTimeRange(startTime: string, endTime: string): Task[] {
        try {
            const start = this.parseTimeForComparison(startTime);
            const end = this.parseTimeForComparison(endTime);

            return this.viewAllTasks().filter(task => {
                const taskStart = this.parseTimeForComparison(task.getStartTimeString());
                const taskEnd = this.parseTimeForComparison(task.getEndTimeString());

                return (taskStart >= start && taskStart < end) ||
                    (taskEnd > start && taskEnd <= end) ||
                    (taskStart <= start && taskEnd >= end);
            });

        } catch (error) {
            logger.error(`Error getting tasks in time range: ${error}`);
            throw error;
        }
    }

    // Conflict detection
    private findConflictingTasks(newTask: Task): Task[] {
        return Array.from(this.tasks.values())
            .filter(existingTask =>
                existingTask.isActive() &&
                existingTask.overlapsWith(newTask)
            );
    }

    public checkForConflicts(taskId: number): Task[] {
        const task = this.tasks.get(taskId);
        if (!task) {
            throw new Error(`Task not found: ID ${taskId}`);
        }

        return this.findConflictingTasks(task);
    }

    // Utility methods
    public clearAllTasks(): void {
        this.tasks.clear();

        const event: ScheduleEvent = {
            type: ScheduleEventType.SCHEDULE_CLEARED,
            message: 'All tasks cleared from schedule',
            timestamp: new Date()
        };

        this.notifyObservers(event);
        logger.info('All tasks cleared');
    }

    public getTaskCount(): number {
        return this.tasks.size;
    }

    public getTotalScheduledTime(): number {
        return Array.from(this.tasks.values())
            .filter(task => task.isActive())
            .reduce((total, task) => total + task.getDurationMinutes(), 0);
    }

    public showScheduleSummary(): void {
        console.log('\n📋 Schedule Summary:');
        console.log(`   Total Tasks: ${this.getTaskCount()}`);
        console.log(`   Total Scheduled Time: ${this.formatDuration(this.getTotalScheduledTime())}`);

        // Count by priority
        const priorityCounts = {
            [Priority.HIGH]: 0,
            [Priority.MEDIUM]: 0,
            [Priority.LOW]: 0
        };

        // Count by status
        const statusCounts = {
            [TaskStatus.PENDING]: 0,
            [TaskStatus.IN_PROGRESS]: 0,
            [TaskStatus.COMPLETED]: 0,
            [TaskStatus.CANCELLED]: 0
        };

        Array.from(this.tasks.values()).forEach(task => {
            priorityCounts[task.getPriority()]++;
            statusCounts[task.getStatus()]++;
        });

        console.log('   Priority Distribution:');
        Object.entries(priorityCounts).forEach(([priority, count]) => {
            if (count > 0) {
                console.log(`     ${priority}: ${count}`);
            }
        });

        console.log('   Status Distribution:');
        Object.entries(statusCounts).forEach(([status, count]) => {
            if (count > 0) {
                console.log(`     ${status}: ${count}`);
            }
        });
    }

    public displayTasks(tasks?: Task[]): void {
        const tasksToDisplay = tasks || this.viewAllTasks();

        if (tasksToDisplay.length === 0) {
            console.log('📭 No tasks scheduled for the day.');
            return;
        }

        console.log(`\n📅 Daily Schedule (${tasksToDisplay.length} tasks):`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        tasksToDisplay.forEach((task, index) => {
            console.log(`${index + 1}. ${task.toString()}`);
        });

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    }

    // Private helper methods
    private validateTaskInput(description: string, startTime: string, endTime: string, priority: Priority): void {
        if (!description || description.trim().length === 0) {
            throw new Error('Task description is required');
        }

        if (!startTime || !endTime) {
            throw new Error('Start time and end time are required');
        }

        if (!Object.values(Priority).includes(priority)) {
            throw new Error(`Invalid priority: ${priority}`);
        }
    }

    private parseTimeForComparison(timeString: string): number {
        const [hours, minutes] = timeString.split(':').map(num => parseInt(num, 10));
        return hours * 60 + minutes;
    }

    private formatDuration(minutes: number): string {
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

    // For testing purposes only
    public static resetInstance(): void {
        ScheduleManager.instance = null as any;
        Task.resetCounter();
        logger.warn('ScheduleManager instance reset (testing only)');
    }
}