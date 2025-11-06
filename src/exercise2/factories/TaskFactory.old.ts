import { Task, Priority } from '../models/Task';
import { logger } from '../../utils/Logger';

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
            priority: 'high'
        });

        this.templates.set('meeting', {
            title: 'Team Meeting',
            description: 'Regular team sync-up meeting',
            duration: 30,
            priority: 'medium'
        });

        this.templates.set('lunch', {
            title: 'Lunch Break',
            description: 'Midday meal and rest period',
            duration: 60,
            priority: 'medium'
        });

        this.templates.set('study', {
            title: 'Study Session',
            description: 'Focused learning and skill development time',
            duration: 90,
            priority: 'high'
        });
    }

    public createCustomTask(
        title: string,
        priority: Priority,
        startTime: Date,
        endTime: Date,
        description: string = ''
    ): Task {
        try {
            logger.info(`Creating custom task: ${title}`);
            const task = new Task(title, priority, startTime, endTime, description);
            logger.info(`Task created successfully with ID: ${task.id}`);
            return task;
        } catch (error) {
            logger.error(`Error creating custom task: ${error}`);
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
                template.priority,
                startTime,
                endTime,
                template.description
            );
            logger.info(`Task created from template '${templateName}' with ID: ${task.id}`);
            return task;
        } catch (error) {
            logger.error(`Error creating task from template: ${error}`);
            throw new Error(`Failed to create task from template: ${error}`);
        }
    }

    public createTaskFromTemplate(type: TaskType, templateIndex: number, startTime: string): Task {
        try {
            const templates = this.templates.get(type);
            if (!templates) {
                throw new Error(`No templates found for task type: ${type}`);
            }

            if (templateIndex < 0 || templateIndex >= templates.length) {
                throw new Error(`Template index ${templateIndex} out of range for type ${type}`);
            }

            const template = templates[templateIndex];
            const endTime = this.calculateEndTime(startTime, template.duration);

            logger.info(`Creating task from template: ${template.description}`);

            const task = new Task(template.description, startTime, endTime, template.priority);
            logger.info(`Template task created successfully with ID: ${task.getId()}`);

            return task;
        } catch (error) {
            logger.error(`Error creating task from template: ${error}`);
            throw new Error(`Failed to create task from template: ${error}`);
        }
    }

    public createQuickTask(type: TaskType, startTime: string, customDescription?: string): Task {
        try {
            const templates = this.templates.get(type);
            if (!templates || templates.length === 0) {
                throw new Error(`No templates available for task type: ${type}`);
            }

            // Use first template as default
            const template = templates[0];
            const description = customDescription || template.description;
            const endTime = this.calculateEndTime(startTime, template.duration);

            logger.info(`Creating quick task: ${description}`);

            const task = new Task(description, startTime, endTime, template.priority);
            logger.info(`Quick task created successfully with ID: ${task.getId()}`);

            return task;
        } catch (error) {
            logger.error(`Error creating quick task: ${error}`);
            throw new Error(`Failed to create quick task: ${error}`);
        }
    }

    private calculateEndTime(startTime: string, durationMinutes: number): string {
        try {
            const [hours, minutes] = startTime.split(':').map(num => parseInt(num, 10));
            const totalMinutes = hours * 60 + minutes + durationMinutes;

            const endHours = Math.floor(totalMinutes / 60) % 24;
            const endMins = totalMinutes % 60;

            return `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;
        } catch (error) {
            throw new Error(`Invalid start time format: ${startTime}`);
        }
    }

    public getTemplatesForType(type: TaskType): TaskTemplate[] {
        const templates = this.templates.get(type);
        return templates ? [...templates] : [];
    }

    public getAllTaskTypes(): TaskType[] {
        return Object.values(TaskType);
    }

    public getTaskTypeDescription(type: TaskType): string {
        switch (type) {
            case TaskType.ROUTINE:
                return 'Regular daily activities and system checks';
            case TaskType.MAINTENANCE:
                return 'Equipment maintenance and system upkeep';
            case TaskType.EXPERIMENT:
                return 'Scientific experiments and research activities';
            case TaskType.EXERCISE:
                return 'Physical fitness and mental health activities';
            case TaskType.COMMUNICATION:
                return 'Communication with ground, family, and public';
            case TaskType.EMERGENCY:
                return 'Emergency procedures and safety drills';
            case TaskType.CUSTOM:
                return 'User-defined custom tasks';
            default:
                return 'Unknown task type';
        }
    }

    public showAvailableTemplates(): void {
        console.log('\nAvailable Task Templates:');

        this.getAllTaskTypes().forEach(type => {
            if (type === TaskType.CUSTOM) return; // Skip custom type

            const templates = this.getTemplatesForType(type);
            if (templates.length > 0) {
                console.log(`\n${this.getTypeIcon(type)} ${type}:`);
                console.log(`   ${this.getTaskTypeDescription(type)}`);

                templates.forEach((template, index) => {
                    const priorityIcon = this.getPriorityIcon(template.priority);
                    console.log(`   ${index + 1}. ${template.description} (${template.duration}min) ${priorityIcon}`);
                });
            }
        });
    }

    private getTypeIcon(type: TaskType): string {
        switch (type) {
            case TaskType.ROUTINE: return '[Routine]';
            case TaskType.MAINTENANCE: return '[Maintenance]';
            case TaskType.EXPERIMENT: return '[Experiment]';
            case TaskType.EXERCISE: return '[Exercise]';
            case TaskType.COMMUNICATION: return '[Communication]';
            case TaskType.EMERGENCY: return '[Emergency]';
            case TaskType.CUSTOM: return '[Custom]';
            default: return '[Unknown]';
        }
    }

    private getPriorityIcon(priority: Priority): string {
        switch (priority) {
            case Priority.HIGH: return '(High)';
            case Priority.MEDIUM: return '(Medium)';
            case Priority.LOW: return '(Low)';
            default: return '(Unknown)';
        }
    }

    public addCustomTemplate(type: TaskType, template: TaskTemplate): void {
        try {
            if (!this.templates.has(type)) {
                this.templates.set(type, []);
            }

            this.templates.get(type)!.push(template);
            logger.info(`Custom template added to ${type}: ${template.description}`);
            console.log(`Custom template added: ${template.description}`);

        } catch (error) {
            logger.error(`Error adding custom template: ${error}`);
            throw new Error(`Failed to add custom template: ${error}`);
        }
    }

    public getTaskStatistics(): any {
        const stats: any = {
            totalTemplates: 0,
            typeBreakdown: {},
            priorityBreakdown: { [Priority.HIGH]: 0, [Priority.MEDIUM]: 0, [Priority.LOW]: 0 },
            averageDuration: 0
        };

        let totalDuration = 0;

        this.templates.forEach((templates, type) => {
            stats.typeBreakdown[type] = templates.length;
            stats.totalTemplates += templates.length;

            templates.forEach(template => {
                stats.priorityBreakdown[template.priority]++;
                totalDuration += template.duration;
            });
        });

        stats.averageDuration = stats.totalTemplates > 0 ? Math.round(totalDuration / stats.totalTemplates) : 0;

        return stats;
    }
}