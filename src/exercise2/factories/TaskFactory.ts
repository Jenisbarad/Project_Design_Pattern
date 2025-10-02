import { Task, Priority, TaskData } from '../models/Task';
import { logger } from '../../utils/Logger';

export enum TaskType {
    ROUTINE = 'ROUTINE',
    MAINTENANCE = 'MAINTENANCE',
    EXPERIMENT = 'EXPERIMENT',
    EXERCISE = 'EXERCISE',
    COMMUNICATION = 'COMMUNICATION',
    EMERGENCY = 'EMERGENCY',
    CUSTOM = 'CUSTOM'
}

export interface TaskTemplate {
    description: string;
    duration: number; // in minutes
    priority: Priority;
    type: TaskType;
}

export class TaskFactory {
    private static instance: TaskFactory;
    private templates: Map<TaskType, TaskTemplate[]>;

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
        // Routine tasks
        this.templates.set(TaskType.ROUTINE, [
            { description: 'Morning System Check', duration: 30, priority: Priority.HIGH, type: TaskType.ROUTINE },
            { description: 'Equipment Status Review', duration: 15, priority: Priority.MEDIUM, type: TaskType.ROUTINE },
            { description: 'Daily Log Entry', duration: 10, priority: Priority.MEDIUM, type: TaskType.ROUTINE },
            { description: 'Communication Check with Ground', duration: 20, priority: Priority.HIGH, type: TaskType.ROUTINE }
        ]);

        // Maintenance tasks
        this.templates.set(TaskType.MAINTENANCE, [
            { description: 'Life Support System Maintenance', duration: 60, priority: Priority.HIGH, type: TaskType.MAINTENANCE },
            { description: 'Solar Panel Inspection', duration: 45, priority: Priority.MEDIUM, type: TaskType.MAINTENANCE },
            { description: 'Cabin Air Filter Replacement', duration: 30, priority: Priority.MEDIUM, type: TaskType.MAINTENANCE },
            { description: 'Battery System Check', duration: 25, priority: Priority.HIGH, type: TaskType.MAINTENANCE }
        ]);

        // Scientific experiments
        this.templates.set(TaskType.EXPERIMENT, [
            { description: 'Microgravity Protein Crystal Growth', duration: 90, priority: Priority.MEDIUM, type: TaskType.EXPERIMENT },
            { description: 'Earth Observation Photography', duration: 45, priority: Priority.LOW, type: TaskType.EXPERIMENT },
            { description: 'Plant Growth Experiment Check', duration: 30, priority: Priority.MEDIUM, type: TaskType.EXPERIMENT },
            { description: 'Zero-G Manufacturing Test', duration: 120, priority: Priority.MEDIUM, type: TaskType.EXPERIMENT }
        ]);

        // Exercise activities
        this.templates.set(TaskType.EXERCISE, [
            { description: 'Cardiovascular Exercise Session', duration: 60, priority: Priority.HIGH, type: TaskType.EXERCISE },
            { description: 'Resistance Training', duration: 45, priority: Priority.HIGH, type: TaskType.EXERCISE },
            { description: 'Flexibility and Mobility Work', duration: 30, priority: Priority.MEDIUM, type: TaskType.EXERCISE },
            { description: 'Mental Health Break', duration: 20, priority: Priority.MEDIUM, type: TaskType.EXERCISE }
        ]);

        // Communication tasks
        this.templates.set(TaskType.COMMUNICATION, [
            { description: 'Mission Control Briefing', duration: 45, priority: Priority.HIGH, type: TaskType.COMMUNICATION },
            { description: 'Family Communication Session', duration: 30, priority: Priority.MEDIUM, type: TaskType.COMMUNICATION },
            { description: 'Public Relations Event', duration: 60, priority: Priority.LOW, type: TaskType.COMMUNICATION },
            { description: 'Scientific Data Transmission', duration: 20, priority: Priority.MEDIUM, type: TaskType.COMMUNICATION }
        ]);

        // Emergency procedures
        this.templates.set(TaskType.EMERGENCY, [
            { description: 'Emergency Drill - Fire', duration: 30, priority: Priority.HIGH, type: TaskType.EMERGENCY },
            { description: 'Emergency Drill - Decompression', duration: 25, priority: Priority.HIGH, type: TaskType.EMERGENCY },
            { description: 'Medical Emergency Response', duration: 60, priority: Priority.HIGH, type: TaskType.EMERGENCY },
            { description: 'System Failure Protocol', duration: 45, priority: Priority.HIGH, type: TaskType.EMERGENCY }
        ]);
    }

    public createTask(taskData: TaskData): Task {
        try {
            logger.info(`Creating custom task: ${taskData.description}`);
            const task = new Task(taskData.description, taskData.startTime, taskData.endTime, taskData.priority);
            logger.info(`Task created successfully with ID: ${task.getId()}`);
            return task;
        } catch (error) {
            logger.error(`Error creating custom task: ${error}`);
            throw new Error(`Failed to create task: ${error}`);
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
        console.log('\n📋 Available Task Templates:');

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
            case TaskType.ROUTINE: return '🔄';
            case TaskType.MAINTENANCE: return '🔧';
            case TaskType.EXPERIMENT: return '🧪';
            case TaskType.EXERCISE: return '💪';
            case TaskType.COMMUNICATION: return '📡';
            case TaskType.EMERGENCY: return '🚨';
            case TaskType.CUSTOM: return '⚙️';
            default: return '❓';
        }
    }

    private getPriorityIcon(priority: Priority): string {
        switch (priority) {
            case Priority.HIGH: return '🔴';
            case Priority.MEDIUM: return '🟡';
            case Priority.LOW: return '🟢';
            default: return '⚪';
        }
    }

    public addCustomTemplate(type: TaskType, template: TaskTemplate): void {
        try {
            if (!this.templates.has(type)) {
                this.templates.set(type, []);
            }

            this.templates.get(type)!.push(template);
            logger.info(`Custom template added to ${type}: ${template.description}`);
            console.log(`✅ Custom template added: ${template.description}`);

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