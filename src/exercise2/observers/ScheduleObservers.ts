import { Task } from '../models/Task';
import { logger } from '../../utils/Logger';

export interface ScheduleObserver {
    update(event: ScheduleEvent): void;
    getObserverName(): string;
}

export enum ScheduleEventType {
    TASK_ADDED = 'TASK_ADDED',
    TASK_REMOVED = 'TASK_REMOVED',
    TASK_UPDATED = 'TASK_UPDATED',
    CONFLICT_DETECTED = 'CONFLICT_DETECTED',
    CONFLICT_RESOLVED = 'CONFLICT_RESOLVED',
    SCHEDULE_CLEARED = 'SCHEDULE_CLEARED'
}

export interface ScheduleEvent {
    type: ScheduleEventType;
    task?: Task;
    conflictingTasks?: Task[];
    message: string;
    timestamp: Date;
}

export class ConflictDetector implements ScheduleObserver {
    private name: string;
    private detectedConflicts: Map<number, Task[]>;

    constructor(name: string = 'Conflict Detector') {
        this.name = name;
        this.detectedConflicts = new Map();
        logger.info(`${this.name} observer initialized`);
    }

    public update(event: ScheduleEvent): void {
        switch (event.type) {
            case ScheduleEventType.TASK_ADDED:
                if (event.task) {
                    this.checkForConflicts(event.task, event.conflictingTasks || []);
                }
                break;

            case ScheduleEventType.CONFLICT_DETECTED:
                this.handleConflictDetected(event);
                break;

            case ScheduleEventType.CONFLICT_RESOLVED:
                this.handleConflictResolved(event);
                break;

            case ScheduleEventType.TASK_REMOVED:
                if (event.task) {
                    this.removeConflictsForTask(event.task);
                }
                break;

            case ScheduleEventType.SCHEDULE_CLEARED:
                this.clearAllConflicts();
                break;
        }
    }

    private checkForConflicts(newTask: Task, conflictingTasks: Task[]): void {
        if (conflictingTasks.length > 0) {
            this.detectedConflicts.set(newTask.getId(), conflictingTasks);

            console.log(`\n⚠️ CONFLICT DETECTED by ${this.name}:`);
            console.log(`   New Task: ${newTask.toString()}`);
            console.log(`   Conflicts with:`);

            conflictingTasks.forEach((conflict, index) => {
                console.log(`   ${index + 1}. ${conflict.toString()}`);
            });

            this.suggestResolution(newTask, conflictingTasks);

            logger.warn(`Conflict detected for task ${newTask.getId()} with ${conflictingTasks.length} other tasks`);
        }
    }

    private handleConflictDetected(event: ScheduleEvent): void {
        console.log(`\n🚨 ${this.name} - ${event.message}`);
        if (event.task && event.conflictingTasks) {
            this.detectedConflicts.set(event.task.getId(), event.conflictingTasks);
        }
    }

    private handleConflictResolved(event: ScheduleEvent): void {
        console.log(`\n✅ ${this.name} - ${event.message}`);
        if (event.task) {
            this.detectedConflicts.delete(event.task.getId());
        }
    }

    private removeConflictsForTask(task: Task): void {
        this.detectedConflicts.delete(task.getId());

        // Also remove this task from other conflicts
        for (const [taskId, conflicts] of this.detectedConflicts.entries()) {
            const updatedConflicts = conflicts.filter(conflict => conflict.getId() !== task.getId());
            if (updatedConflicts.length !== conflicts.length) {
                if (updatedConflicts.length === 0) {
                    this.detectedConflicts.delete(taskId);
                } else {
                    this.detectedConflicts.set(taskId, updatedConflicts);
                }
            }
        }
    }

    private clearAllConflicts(): void {
        this.detectedConflicts.clear();
        console.log(`\n🔄 ${this.name} - All conflicts cleared`);
    }

    private suggestResolution(newTask: Task, conflictingTasks: Task[]): void {
        console.log(`\n💡 Resolution Suggestions:`);

        // Suggest alternative time slots
        const earliestConflict = conflictingTasks.reduce((earliest, task) =>
            task.getStartTime() < earliest.getStartTime() ? task : earliest
        );

        const latestConflict = conflictingTasks.reduce((latest, task) =>
            task.getEndTime() > latest.getEndTime() ? task : latest
        );

        const beforeTime = this.subtractMinutes(earliestConflict.getStartTimeString(), newTask.getDurationMinutes());
        const afterTime = latestConflict.getEndTimeString();

        if (beforeTime) {
            console.log(`   1. Schedule before conflicts: ${beforeTime} - ${earliestConflict.getStartTimeString()}`);
        }

        console.log(`   2. Schedule after conflicts: ${afterTime} - ${this.addMinutes(afterTime, newTask.getDurationMinutes())}`);

        // Priority-based suggestion
        const highPriorityConflicts = conflictingTasks.filter(task => task.getPriority() === 'High');
        if (highPriorityConflicts.length < conflictingTasks.length) {
            console.log(`   3. Consider rescheduling lower priority conflicting tasks`);
        }
    }

    private subtractMinutes(timeString: string, minutes: number): string | null {
        try {
            const [hours, mins] = timeString.split(':').map(num => parseInt(num, 10));
            const totalMinutes = hours * 60 + mins - minutes;

            if (totalMinutes < 0) return null;

            const newHours = Math.floor(totalMinutes / 60);
            const newMins = totalMinutes % 60;

            return `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`;
        } catch {
            return null;
        }
    }

    private addMinutes(timeString: string, minutes: number): string {
        const [hours, mins] = timeString.split(':').map(num => parseInt(num, 10));
        const totalMinutes = hours * 60 + mins + minutes;

        const newHours = Math.floor(totalMinutes / 60) % 24;
        const newMins = totalMinutes % 60;

        return `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`;
    }

    public getObserverName(): string {
        return this.name;
    }

    public hasConflicts(): boolean {
        return this.detectedConflicts.size > 0;
    }

    public getConflictCount(): number {
        return this.detectedConflicts.size;
    }

    public getConflictReport(): void {
        if (this.detectedConflicts.size === 0) {
            console.log(`\n✅ ${this.name} - No conflicts detected`);
            return;
        }

        console.log(`\n⚠️ ${this.name} - Conflict Report:`);
        console.log(`   Total conflicting tasks: ${this.detectedConflicts.size}`);

        for (const [taskId, conflicts] of this.detectedConflicts.entries()) {
            console.log(`\n   Task ID ${taskId} conflicts with ${conflicts.length} other task(s):`);
            conflicts.forEach((conflict, index) => {
                console.log(`     ${index + 1}. ${conflict.toString()}`);
            });
        }
    }
}

export class NotificationCenter implements ScheduleObserver {
    private name: string;
    private notifications: string[];

    constructor(name: string = 'Notification Center') {
        this.name = name;
        this.notifications = [];
        logger.info(`${this.name} observer initialized`);
    }

    public update(event: ScheduleEvent): void {
        const notification = `[${event.timestamp.toLocaleTimeString()}] ${event.message}`;
        this.notifications.push(notification);

        switch (event.type) {
            case ScheduleEventType.TASK_ADDED:
                console.log(`\n📢 ${this.name}: Task added successfully`);
                if (event.task) {
                    console.log(`   ${event.task.toString()}`);
                }
                break;

            case ScheduleEventType.TASK_REMOVED:
                console.log(`\n📢 ${this.name}: Task removed`);
                break;

            case ScheduleEventType.CONFLICT_DETECTED:
                console.log(`\n🚨 ${this.name}: CONFLICT ALERT!`);
                console.log(`   ${event.message}`);
                break;

            case ScheduleEventType.SCHEDULE_CLEARED:
                console.log(`\n📢 ${this.name}: Schedule cleared`);
                this.notifications = []; // Clear notifications when schedule is cleared
                break;
        }

        logger.info(`Notification: ${notification}`);
    }

    public getObserverName(): string {
        return this.name;
    }

    public getNotifications(): string[] {
        return [...this.notifications];
    }

    public showRecentNotifications(count: number = 5): void {
        const recent = this.notifications.slice(-count);

        if (recent.length === 0) {
            console.log(`\n📭 ${this.name} - No notifications`);
            return;
        }

        console.log(`\n📋 ${this.name} - Recent Notifications:`);
        recent.forEach((notification, index) => {
            console.log(`   ${index + 1}. ${notification}`);
        });
    }

    public clearNotifications(): void {
        this.notifications = [];
        console.log(`\n🗑️ ${this.name} - Notifications cleared`);
    }
}

export class ScheduleAnalyzer implements ScheduleObserver {
    private name: string;
    private taskStats: {
        tasksAdded: number;
        tasksRemoved: number;
        conflictsDetected: number;
        totalDuration: number;
    };

    constructor(name: string = 'Schedule Analyzer') {
        this.name = name;
        this.taskStats = {
            tasksAdded: 0,
            tasksRemoved: 0,
            conflictsDetected: 0,
            totalDuration: 0
        };
        logger.info(`${this.name} observer initialized`);
    }

    public update(event: ScheduleEvent): void {
        switch (event.type) {
            case ScheduleEventType.TASK_ADDED:
                this.taskStats.tasksAdded++;
                if (event.task) {
                    this.taskStats.totalDuration += event.task.getDurationMinutes();
                }
                break;

            case ScheduleEventType.TASK_REMOVED:
                this.taskStats.tasksRemoved++;
                if (event.task) {
                    this.taskStats.totalDuration -= event.task.getDurationMinutes();
                }
                break;

            case ScheduleEventType.CONFLICT_DETECTED:
                this.taskStats.conflictsDetected++;
                break;

            case ScheduleEventType.SCHEDULE_CLEARED:
                this.resetStats();
                break;
        }
    }

    public getObserverName(): string {
        return this.name;
    }

    public showStatistics(): void {
        console.log(`\n📊 ${this.name} - Schedule Statistics:`);
        console.log(`   Tasks Added: ${this.taskStats.tasksAdded}`);
        console.log(`   Tasks Removed: ${this.taskStats.tasksRemoved}`);
        console.log(`   Active Tasks: ${this.taskStats.tasksAdded - this.taskStats.tasksRemoved}`);
        console.log(`   Conflicts Detected: ${this.taskStats.conflictsDetected}`);
        console.log(`   Total Duration: ${this.formatDuration(this.taskStats.totalDuration)}`);
        console.log(`   Average Task Duration: ${this.taskStats.tasksAdded > 0 ?
            this.formatDuration(Math.round(this.taskStats.totalDuration / this.taskStats.tasksAdded)) : '0m'}`);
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

    private resetStats(): void {
        this.taskStats = {
            tasksAdded: 0,
            tasksRemoved: 0,
            conflictsDetected: 0,
            totalDuration: 0
        };
    }

    public getStats(): any {
        return { ...this.taskStats };
    }
}