import { Task, Priority } from '../models/Task';
import { logger } from '../../utils/Logger';

export type TaskType = 'workout' | 'meeting' | 'lunch' | 'study';

interface TaskTemplate {
    title: string;
    description: string;
    duration: number; // in minutes
    priority: Priority;
}

export class TaskFactory {
    private static instance: TaskFactory;
    private templates: Map<string, TaskTemplate>;

    private constructor() {
        this.templates = new Map();
        this.initializeTemplates();
        logger.info('TaskFactory initialized with predefined templates');
    }

    public static getInstance(): TaskFactory {
        if (!TaskFactory.instance) {
            TaskFactory.instance = new TaskFactory();
        }
        return TaskFactory.instance;
    }

    private initializeTemplates(): void {
        this.templates.set('workout', {
            title: 'Daily Workout',
            description: 'Exercise session for maintaining fitness',
            duration: 60,
            priority: Priority.HIGH
        });

        this.templates.set('meeting', {
            title: 'Team Meeting',
            description: 'Regular team sync-up meeting',
            duration: 30,
            priority: Priority.MEDIUM
        });

        this.templates.set('lunch', {
            title: 'Lunch Break',
            description: 'Midday meal and rest period',
            duration: 60,
            priority: Priority.MEDIUM
        });

        this.templates.set('study', {
            title: 'Study Session',
            description: 'Focused learning and skill development time',
            duration: 90,
            priority: Priority.HIGH
        });
    }

    public createTask(
        title: string,
        description: string,
        priority: Priority,
        startTime: Date,
        endTime: Date
    ): Task {
        try {
            logger.info(`Creating task: ${title}`);
            const task = new Task(title, description, priority, startTime, endTime);
            logger.info(`Task created successfully with ID: ${task.id}`);
            return task;
        } catch (error) {
            logger.error(`Error creating task: ${error}`);
            throw new Error(`Failed to create task: ${error}`);
        }
    }

    public createFromTemplate(templateName: string, startTime: Date): Task | null {
        const template = this.templates.get(templateName.toLowerCase());
        if (!template) {
            logger.warn(`Template '${templateName}' not found`);
            return null;
        }

        try {
            const endTime = new Date(startTime.getTime() + template.duration * 60000);
            const task = new Task(
                template.title,
                template.description,
                template.priority,
                startTime,
                endTime
            );
            logger.info(`Task created from template '${templateName}' with ID: ${task.id}`);
            return task;
        } catch (error) {
            logger.error(`Error creating task from template: ${error}`);
            throw new Error(`Failed to create task from template: ${error}`);
        }
    }
}