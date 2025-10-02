import { ScheduleManager } from './services/ScheduleManager';
import { TaskFactory, TaskType } from './factories/TaskFactory';
import { Priority, TaskStatus } from './models/Task';
import { logger } from '../utils/Logger';

export class ConsoleInterface {
    private scheduleManager: ScheduleManager;
    private taskFactory: TaskFactory;
    private isRunning: boolean;

    constructor() {
        this.scheduleManager = ScheduleManager.getInstance();
        this.taskFactory = TaskFactory.getInstance();
        this.isRunning = false;
        logger.info('Console Interface initialized');
    }

    public start(): void {
        this.isRunning = true;
        this.showWelcomeMessage();
        this.loadSampleTasks();
        this.showMainMenu();
    }

    private showWelcomeMessage(): void {
        console.log('\n🚀 ═══════════════════════════════════════════════════════════');
        console.log('🚀      ASTRONAUT DAILY SCHEDULE ORGANIZER');
        console.log('🚀 ═══════════════════════════════════════════════════════════');
        console.log('🌌 Welcome to your space station schedule management system!');
        console.log('⭐ Organize your daily tasks efficiently in zero gravity.');
        console.log('');
    }

    private showMainMenu(): void {
        if (!this.isRunning) return;

        console.log('\n🛠️ ═══════════════════════════════════════');
        console.log('🛠️            MAIN MENU');
        console.log('🛠️ ═══════════════════════════════════════');
        console.log('');
        console.log('📋 TASK MANAGEMENT:');
        console.log('   1. Add New Custom Task');
        console.log('   2. Add Task from Template');
        console.log('   3. Remove Task');
        console.log('   4. Update Task');
        console.log('   5. Mark Task as Completed');
        console.log('');
        console.log('📊 VIEW & FILTER:');
        console.log('   6. View All Tasks');
        console.log('   7. View Tasks by Priority');
        console.log('   8. View Tasks by Status');
        console.log('   9. View Tasks in Time Range');
        console.log('');
        console.log('🔧 UTILITIES:');
        console.log('   10. Show Available Templates');
        console.log('   11. Check for Conflicts');
        console.log('   12. Show Schedule Summary');
        console.log('   13. Show Notifications');
        console.log('   14. Clear All Tasks');
        console.log('');
        console.log('❌ EXIT:');
        console.log('   0. Exit Program');
        console.log('');

        this.promptForChoice();
    }

    private promptForChoice(): void {
        // Simulate user input (in a real application, you'd use readline or similar)
        // For demonstration, we'll run through a scripted sequence
        this.runDemoSequence();
    }

    private runDemoSequence(): void {
        console.log('🎮 Running demonstration sequence...\n');

        try {
            // 1. Show available templates
            console.log('📋 === SHOWING AVAILABLE TEMPLATES ===');
            this.handleShowTemplates();

            // 2. Add some tasks from templates
            console.log('\n➕ === ADDING TASKS FROM TEMPLATES ===');
            this.handleAddFromTemplate(TaskType.ROUTINE, 0, '06:00'); // Morning System Check
            this.handleAddFromTemplate(TaskType.EXERCISE, 0, '07:00'); // Cardiovascular Exercise
            this.handleAddFromTemplate(TaskType.MAINTENANCE, 0, '09:00'); // Life Support Maintenance

            // 3. Add a custom task
            console.log('\n➕ === ADDING CUSTOM TASK ===');
            this.handleAddCustomTask('Scientific Data Analysis', '11:00', '12:30', Priority.MEDIUM);

            // 4. Try to add a conflicting task
            console.log('\n⚠️ === DEMONSTRATING CONFLICT DETECTION ===');
            this.handleAddCustomTask('Emergency Drill', '11:30', '12:00', Priority.HIGH);

            // 5. View all tasks
            console.log('\n📋 === VIEWING ALL TASKS ===');
            this.handleViewAllTasks();

            // 6. View by priority
            console.log('\n🔴 === VIEWING HIGH PRIORITY TASKS ===');
            this.handleViewByPriority(Priority.HIGH);

            // 7. Update a task
            console.log('\n✏️ === UPDATING TASK ===');
            this.handleUpdateTask(2, { description: 'Extended Cardio Workout Session' });

            // 8. Mark task as completed
            console.log('\n✅ === MARKING TASK AS COMPLETED ===');
            this.handleMarkCompleted(1);

            // 9. Show final schedule
            console.log('\n📊 === FINAL SCHEDULE OVERVIEW ===');
            this.handleScheduleSummary();
            this.handleViewAllTasks();

            // 10. Show notifications
            console.log('\n📢 === NOTIFICATIONS SUMMARY ===');
            this.handleShowNotifications();

        } catch (error) {
            console.log(`❌ Error during demonstration: ${error}`);
            logger.error(`Demo sequence error: ${error}`);
        }

        console.log('\n🎉 ═══════════════════════════════════════');
        console.log('🎉   DEMONSTRATION COMPLETED!');
        console.log('🎉 ═══════════════════════════════════════');
        this.isRunning = false;
    }

    private handleShowTemplates(): void {
        try {
            this.taskFactory.showAvailableTemplates();
            console.log('\n📊 Template Statistics:');
            const stats = this.taskFactory.getTaskStatistics();
            console.log(`   Total Templates: ${stats.totalTemplates}`);
            console.log(`   Average Duration: ${stats.averageDuration} minutes`);
        } catch (error) {
            console.log(`❌ Error showing templates: ${error}`);
        }
    }

    private handleAddCustomTask(description: string, startTime: string, endTime: string, priority: Priority): void {
        try {
            console.log(`➕ Adding custom task: "${description}" (${startTime}-${endTime}) [${priority}]`);
            const task = this.scheduleManager.addTask(description, startTime, endTime, priority);
            console.log(`✅ Task added successfully with ID: ${task.getId()}`);
        } catch (error) {
            console.log(`❌ Failed to add task: ${error}`);
        }
    }

    private handleAddFromTemplate(type: TaskType, templateIndex: number, startTime: string): void {
        try {
            const templates = this.taskFactory.getTemplatesForType(type);
            if (templates.length > templateIndex) {
                const template = templates[templateIndex];
                console.log(`➕ Adding template task: "${template.description}" at ${startTime}`);

                const task = this.scheduleManager.addTaskFromTemplate(type, templateIndex, startTime);
                console.log(`✅ Template task added successfully with ID: ${task.getId()}`);
            }
        } catch (error) {
            console.log(`❌ Failed to add template task: ${error}`);
        }
    }

    private handleViewAllTasks(): void {
        try {
            const tasks = this.scheduleManager.viewAllTasks();
            this.scheduleManager.displayTasks(tasks);
        } catch (error) {
            console.log(`❌ Error viewing tasks: ${error}`);
        }
    }

    private handleViewByPriority(priority: Priority): void {
        try {
            console.log(`📊 Filtering tasks by priority: ${priority}`);
            const tasks = this.scheduleManager.viewTasksByPriority(priority);

            if (tasks.length === 0) {
                console.log(`📭 No ${priority.toLowerCase()} priority tasks found.`);
            } else {
                console.log(`\n🎯 ${priority} Priority Tasks (${tasks.length} found):`);
                tasks.forEach((task, index) => {
                    console.log(`   ${index + 1}. ${task.toString()}`);
                });
            }
        } catch (error) {
            console.log(`❌ Error filtering by priority: ${error}`);
        }
    }

    private handleUpdateTask(taskId: number, updates: any): void {
        try {
            console.log(`✏️ Updating task ID ${taskId}...`);
            const task = this.scheduleManager.updateTask(taskId, updates);
            console.log(`✅ Task updated: ${task.toString()}`);
        } catch (error) {
            console.log(`❌ Failed to update task: ${error}`);
        }
    }

    private handleMarkCompleted(taskId: number): void {
        try {
            console.log(`✅ Marking task ID ${taskId} as completed...`);
            const task = this.scheduleManager.updateTask(taskId, { status: TaskStatus.COMPLETED });
            console.log(`✅ Task completed: ${task.toString()}`);
        } catch (error) {
            console.log(`❌ Failed to mark task as completed: ${error}`);
        }
    }

    private handleScheduleSummary(): void {
        try {
            this.scheduleManager.showScheduleSummary();
        } catch (error) {
            console.log(`❌ Error showing schedule summary: ${error}`);
        }
    }

    private handleShowNotifications(): void {
        try {
            // Get notification center observer
            const observers = (this.scheduleManager as any).observers;
            const notificationCenter = observers.find((obs: any) =>
                obs.getObserverName && obs.getObserverName().includes('Notification')
            );

            if (notificationCenter && notificationCenter.showRecentNotifications) {
                notificationCenter.showRecentNotifications(10);
            }

            // Show conflict detector report
            const conflictDetector = observers.find((obs: any) =>
                obs.getObserverName && obs.getObserverName().includes('Conflict')
            );

            if (conflictDetector && conflictDetector.getConflictReport) {
                conflictDetector.getConflictReport();
            }

            // Show analytics
            const analyzer = observers.find((obs: any) =>
                obs.getObserverName && obs.getObserverName().includes('Analyzer')
            );

            if (analyzer && analyzer.showStatistics) {
                analyzer.showStatistics();
            }

        } catch (error) {
            console.log(`❌ Error showing notifications: ${error}`);
        }
    }

    private loadSampleTasks(): void {
        console.log('🔄 Loading sample astronaut schedule...');

        try {
            // Add some initial sample tasks to demonstrate the system
            this.scheduleManager.addTask('Daily Health Check', '05:30', '06:00', Priority.HIGH);
            this.scheduleManager.addTask('Breakfast and Preparation', '08:30', '09:30', Priority.MEDIUM);

            console.log('✅ Sample tasks loaded successfully!');
        } catch (error) {
            console.log(`⚠️ Warning: Could not load sample tasks: ${error}`);
        }
    }

    public stop(): void {
        this.isRunning = false;
        console.log('\n👋 Thank you for using the Astronaut Daily Schedule Organizer!');
        console.log('🚀 Have a productive day in space! 🌌');
        logger.info('Console Interface stopped');
    }

    // Method to simulate different user scenarios
    public runScenario(scenarioName: string): void {
        console.log(`\n🎭 Running scenario: ${scenarioName}`);

        switch (scenarioName.toLowerCase()) {
            case 'conflict':
                this.runConflictScenario();
                break;
            case 'priority':
                this.runPriorityScenario();
                break;
            case 'full-day':
                this.runFullDayScenario();
                break;
            default:
                console.log('❓ Unknown scenario. Available scenarios: conflict, priority, full-day');
        }
    }

    private runConflictScenario(): void {
        console.log('\n⚠️ === CONFLICT SCENARIO ===');

        // Add overlapping tasks to demonstrate conflict detection
        this.handleAddCustomTask('EVA Preparation', '10:00', '11:30', Priority.HIGH);
        this.handleAddCustomTask('Equipment Calibration', '10:45', '12:00', Priority.MEDIUM);
        this.handleAddCustomTask('Emergency Drill', '11:00', '11:45', Priority.HIGH);

        this.handleViewAllTasks();
    }

    private runPriorityScenario(): void {
        console.log('\n🎯 === PRIORITY SCENARIO ===');

        // Add tasks with different priorities
        this.handleAddCustomTask('Critical System Alert', '14:00', '14:30', Priority.HIGH);
        this.handleAddCustomTask('Routine Maintenance', '14:15', '15:00', Priority.LOW);
        this.handleAddCustomTask('Mission Control Communication', '14:00', '14:45', Priority.HIGH);

        console.log('\n🔴 High Priority Tasks:');
        this.handleViewByPriority(Priority.HIGH);
    }

    private runFullDayScenario(): void {
        console.log('\n📅 === FULL DAY SCENARIO ===');

        // Clear existing tasks first
        this.scheduleManager.clearAllTasks();

        // Create a full day schedule
        const fullDayTasks = [
            { desc: 'Wake Up & Personal Hygiene', start: '06:00', end: '06:30', priority: Priority.HIGH },
            { desc: 'Morning Exercise', start: '06:30', end: '07:30', priority: Priority.HIGH },
            { desc: 'Breakfast', start: '07:30', end: '08:30', priority: Priority.MEDIUM },
            { desc: 'Mission Briefing', start: '08:30', end: '09:30', priority: Priority.HIGH },
            { desc: 'Scientific Experiments', start: '09:30', end: '12:00', priority: Priority.MEDIUM },
            { desc: 'Lunch Break', start: '12:00', end: '13:00', priority: Priority.MEDIUM },
            { desc: 'Equipment Maintenance', start: '13:00', end: '15:00', priority: Priority.HIGH },
            { desc: 'Data Analysis', start: '15:00', end: '17:00', priority: Priority.MEDIUM },
            { desc: 'Dinner', start: '17:00', end: '18:00', priority: Priority.MEDIUM },
            { desc: 'Communication with Earth', start: '18:00', end: '19:00', priority: Priority.MEDIUM },
            { desc: 'Personal Time', start: '19:00', end: '21:00', priority: Priority.LOW },
            { desc: 'Sleep Preparation', start: '21:00', end: '22:00', priority: Priority.MEDIUM }
        ];

        fullDayTasks.forEach(task => {
            this.handleAddCustomTask(task.desc, task.start, task.end, task.priority);
        });

        this.handleViewAllTasks();
        this.handleScheduleSummary();
    }
}