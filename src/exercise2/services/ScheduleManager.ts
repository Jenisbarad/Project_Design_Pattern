import { Task, Priority, TaskStatus } from '../models/Task';
import { TaskFactory } from '../factories/TaskFactory';
import { logger } from '../../utils/Logger';

export class ScheduleManager {
    private static instance: ScheduleManager;
    private tasks: Map<string, Task>;
    private taskFactory: TaskFactory;

    private constructor() {
        this.tasks = new Map();
        this.taskFactory = TaskFactory.getInstance();
        logger.info('ScheduleManager singleton instance created');
    }

    public static getInstance(): ScheduleManager {
        if (!ScheduleManager.instance) {
            ScheduleManager.instance = new ScheduleManager();
        }
        return ScheduleManager.instance;
    }

    public addTask(task: Task): void {
        try {
            // Check for conflicts
            const conflicts = this.findConflictingTasks(task);
            if (conflicts.length > 0) {
                console.log('\nWarning: Task conflicts detected:');
                conflicts.forEach(conflict => {
                    console.log(`- ${conflict.title} (${conflict.startTime.toLocaleString()} - ${conflict.endTime.toLocaleString()})`);
                });
            }

            // Add task to collection
            this.tasks.set(task.id, task);
            logger.info(`Task ${task.id} added successfully`);
        } catch (error) {
            logger.error(`Error adding task: ${error}`);
            throw error;
        }
    }

    public removeTask(taskId: string): boolean {
        const task = this.tasks.get(taskId);
        if (!task) {
            return false;
        }
        this.tasks.delete(taskId);
        logger.info(`Task ${taskId} removed successfully`);
        return true;
    }

    public updateTask(taskId: string, data: Partial<Task>): boolean {
        const task = this.tasks.get(taskId);
        if (!task) {
            return false;
        }

        try {
            task.update(data);
            logger.info(`Task ${taskId} updated successfully`);
            return true;
        } catch (error) {
            logger.error(`Error updating task: ${error}`);
            return false;
        }
    }

    public markTaskAsCompleted(taskId: string): boolean {
        const task = this.tasks.get(taskId);
        if (!task) {
            return false;
        }

        task.markAsCompleted();
        logger.info(`Task ${taskId} marked as completed`);
        return true;
    }

    public getTask(taskId: string): Task | undefined {
        return this.tasks.get(taskId);
    }

    public getAllTasks(): Task[] {
        return Array.from(this.tasks.values());
    }

    public getTasksByPriority(priority: Priority): Task[] {
        return this.getAllTasks().filter(task => task.priority === priority);
    }

    public getTasksByStatus(status: TaskStatus): Task[] {
        return this.getAllTasks().filter(task => task.status === status);
    }

    public getTasksInTimeRange(startTime: Date, endTime: Date): Task[] {
        return this.getAllTasks().filter(task => 
            task.startTime >= startTime && task.endTime <= endTime
        );
    }

    public clearAllTasks(): void {
        this.tasks.clear();
        logger.info('All tasks cleared');
    }

    public getTaskCount(): number {
        return this.tasks.size;
    }

    public getTotalScheduledTime(): number {
        return this.getAllTasks().reduce((total, task) => {
            const duration = (task.endTime.getTime() - task.startTime.getTime()) / (1000 * 60); // in minutes
            return total + duration;
        }, 0);
    }

    private findConflictingTasks(newTask: Task): Task[] {
        return this.getAllTasks().filter(task => 
            task.id !== newTask.id && task.overlaps(newTask)
        );
    }
}