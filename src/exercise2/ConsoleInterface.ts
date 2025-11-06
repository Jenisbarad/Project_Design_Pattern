import { Task, Priority, TaskStatus } from './models/Task';
import { TaskFactory } from './factories/TaskFactory';
import { ScheduleManager } from './services/ScheduleManager';
import { logger } from '../utils/Logger';
import * as readline from 'readline';

export class ConsoleInterface {
    private scheduleManager: ScheduleManager;
    private taskFactory: TaskFactory;
    private isRunning: boolean;
    private rl: readline.Interface;

    constructor() {
        this.scheduleManager = ScheduleManager.getInstance();
        this.taskFactory = TaskFactory.getInstance();
        this.isRunning = false;
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
    }

    public async start(): Promise<void> {
        this.isRunning = true;
        while (this.isRunning) {
            console.log('\nAstronaut Schedule Manager');
            console.log('1. Add Task');
            console.log('2. View All Tasks');
            console.log('3. Update Task Status');
            console.log('4. Clear All Tasks');
            console.log('0. Exit');

            const choice = await this.askQuestion('Enter your choice (0-4): ');
            await this.handleMenuChoice(choice);
        }
        this.stop();
    }

    private async handleMenuChoice(choice: string): Promise<void> {
        const option = parseInt(choice);
        
        if (isNaN(option) || option < 0 || option > 4) {
            console.log('Invalid choice. Please enter a number between 0 and 4.');
            return;
        }

        switch (option) {
            case 0:
                this.isRunning = false;
                break;
            case 1:
                await this.addTask();
                break;
            case 2:
                this.viewAllTasks();
                break;
            case 3:
                await this.updateTaskStatus();
                break;
            case 4:
                this.clearAllTasks();
                break;
        }
    }

    private async addTask(): Promise<void> {
        const title = await this.askQuestion('Enter task title: ');
        const description = await this.askQuestion('Enter task description: ');
        const priorityInput = await this.askQuestion('Enter priority (HIGH/MEDIUM/LOW): ');
        const priority = Priority[priorityInput.toUpperCase() as keyof typeof Priority];
        
        const startTimeStr = await this.askQuestion('Enter start time (YYYY-MM-DD HH:mm): ');
        const endTimeStr = await this.askQuestion('Enter end time (YYYY-MM-DD HH:mm): ');
        
        const startTime = new Date(startTimeStr);
        const endTime = new Date(endTimeStr);

        try {
            const task = this.taskFactory.createTask(title, description, priority, startTime, endTime);
            this.scheduleManager.addTask(task);
            console.log('Task added successfully!');
        } catch (error) {
            console.error('Error adding task:', error);
        }
    }

    private viewAllTasks(): void {
        const tasks = this.scheduleManager.getAllTasks();
        if (tasks.length === 0) {
            console.log('No tasks found.');
            return;
        }

        console.log('\nAll Tasks:');
        tasks.forEach(task => {
            console.log('\n' + '-'.repeat(50));
            console.log(`ID: ${task.id}`);
            console.log(`Title: ${task.title}`);
            console.log(`Description: ${task.description}`);
            console.log(`Priority: ${task.priority}`);
            console.log(`Status: ${task.status}`);
            console.log(`Start Time: ${task.startTime.toLocaleString()}`);
            console.log(`End Time: ${task.endTime.toLocaleString()}`);
        });
    }

    private async updateTaskStatus(): Promise<void> {
        const tasks = this.scheduleManager.getAllTasks();
        if (tasks.length === 0) {
            console.log('No tasks found.');
            return;
        }

        this.viewAllTasks();
        const taskId = await this.askQuestion('Enter task ID to update: ');
        const statusInput = await this.askQuestion('Enter new status (NOT_STARTED/IN_PROGRESS/COMPLETED): ');
        const status = TaskStatus[statusInput.toUpperCase() as keyof typeof TaskStatus];

        try {
            const task = tasks.find(t => t.id === taskId);
            if (task) {
                task.status = status;
                console.log('Task status updated successfully!');
            } else {
                console.log('Task not found.');
            }
        } catch (error) {
            console.error('Error updating task status:', error);
        }
    }

    private clearAllTasks(): void {
        this.scheduleManager.clearAllTasks();
        console.log('All tasks cleared successfully!');
    }

    private askQuestion(question: string): Promise<string> {
        return new Promise((resolve) => {
            this.rl.question(question, resolve);
        });
    }

    public stop(): void {
        this.isRunning = false;
        this.rl.close();
    }

    public runScenario(): void {
        // Example scenario implementation
        const task1 = this.taskFactory.createTask(
            "Morning Exercise",
            "Complete physical training routine",
            Priority.HIGH,
            new Date(2024, 0, 1, 6, 0),
            new Date(2024, 0, 1, 7, 0)
        );

        const task2 = this.taskFactory.createTask(
            "System Maintenance",
            "Perform routine system checks",
            Priority.MEDIUM,
            new Date(2024, 0, 1, 9, 0),
            new Date(2024, 0, 1, 10, 0)
        );

        this.scheduleManager.addTask(task1);
        this.scheduleManager.addTask(task2);
        
        console.log("Scenario tasks added successfully!");
        this.viewAllTasks();
    }
}