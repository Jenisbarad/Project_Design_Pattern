import { ConsoleInterface } from './ConsoleInterface';
import { ScheduleManager } from './services/ScheduleManager';
import { logger } from '../utils/Logger';

/**
 * Exercise 2: Astronaut Daily Schedule Organizer
 * 
 * This console-based application helps astronauts organize their daily schedules.
 * It demonstrates the implementation of several design patterns:
 * 
 * 1. Singleton Pattern - ScheduleManager ensures only one instance manages all tasks
 * 2. Factory Pattern - TaskFactory creates different types of tasks from templates
 * 3. Observer Pattern - Multiple observers monitor schedule changes and conflicts
 * 
 * Features:
 * - Add, remove, and update tasks
 * - Conflict detection with automatic notifications
 * - Task templates for common astronaut activities
 * - Priority-based task filtering
 * - Comprehensive error handling and logging
 * - Real-time schedule analysis and statistics
 */

export class AstronautScheduleOrganizer {
    private consoleInterface: ConsoleInterface;
    private scheduleManager: ScheduleManager;

    constructor() {
        logger.info('Astronaut Schedule Organizer starting up...');

        this.scheduleManager = ScheduleManager.getInstance();
        this.consoleInterface = new ConsoleInterface();

        logger.info('All components initialized successfully');
    }

    public run(): void {
        try {
            console.log('\n🚀 Starting Astronaut Daily Schedule Organizer...');

            // Show system information
            this.showSystemInfo();

            // Start the main interface
            this.consoleInterface.start();

            // Demonstrate additional scenarios
            this.runAdditionalDemonstrations();

            console.log('\n✅ Application completed successfully!');

        } catch (error) {
            console.log(`❌ Application error: ${error}`);
            logger.error(`Application error: ${error}`);
        } finally {
            this.shutdown();
        }
    }

    private showSystemInfo(): void {
        console.log('\n📊 System Information:');
        console.log('   Design Patterns Implemented:');
        console.log('   ✓ Singleton Pattern - Schedule Manager');
        console.log('   ✓ Factory Pattern - Task Creation');
        console.log('   ✓ Observer Pattern - Event Notifications');
        console.log('');
        console.log('   Key Features:');
        console.log('   ✓ CRUD Operations (Create, Read, Update, Delete)');
        console.log('   ✓ Conflict Detection & Resolution');
        console.log('   ✓ Task Templates & Categories');
        console.log('   ✓ Priority Management');
        console.log('   ✓ Real-time Notifications');
        console.log('   ✓ Comprehensive Error Handling');
        console.log('   ✓ Performance Optimization');
        console.log('   ✓ Logging & Analytics');
    }

    private runAdditionalDemonstrations(): void {
        console.log('\n🎭 ═══════════════════════════════════════');
        console.log('🎭    ADDITIONAL SCENARIO DEMONSTRATIONS');
        console.log('🎭 ═══════════════════════════════════════');

        // Reset schedule for clean demonstrations
        this.scheduleManager.clearAllTasks();

        // Run different scenarios to showcase capabilities
        this.consoleInterface.runScenario('conflict');

        console.log('\n' + '─'.repeat(60));
        this.scheduleManager.clearAllTasks();
        this.consoleInterface.runScenario('priority');

        console.log('\n' + '─'.repeat(60));
        this.consoleInterface.runScenario('full-day');
    }

    private shutdown(): void {
        try {
            console.log('\n🔄 Shutting down Astronaut Schedule Organizer...');

            // Show final statistics
            this.showFinalStatistics();

            // Stop console interface
            this.consoleInterface.stop();

            console.log('✅ Shutdown completed successfully');
            logger.info('Application shutdown completed');

        } catch (error) {
            console.log(`❌ Error during shutdown: ${error}`);
            logger.error(`Shutdown error: ${error}`);
        }
    }

    private showFinalStatistics(): void {
        try {
            console.log('\n📈 Final Session Statistics:');

            // Get current schedule statistics
            const taskCount = this.scheduleManager.getTaskCount();
            const totalTime = this.scheduleManager.getTotalScheduledTime();

            console.log(`   Tasks Created: ${taskCount}`);
            console.log(`   Total Scheduled Time: ${this.formatDuration(totalTime)}`);

            // Show log statistics
            const logs = logger.getLogs();
            console.log(`   Log Entries: ${logs.length}`);

            // Show observer statistics
            const observers = (this.scheduleManager as any).observers;
            console.log(`   Active Observers: ${observers ? observers.length : 0}`);

        } catch (error) {
            console.log(`❌ Error generating statistics: ${error}`);
        }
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

    // Static method for easy instantiation
    public static createAndRun(): void {
        const app = new AstronautScheduleOrganizer();
        app.run();
    }
}

// Export main components for external use
export { ScheduleManager } from './services/ScheduleManager';
export { TaskFactory, TaskType } from './factories/TaskFactory';
export { Task, Priority, TaskStatus } from './models/Task';
export { ConsoleInterface } from './ConsoleInterface';

// Main execution function
export function runExercise2(): void {
    AstronautScheduleOrganizer.createAndRun();
}

// Run immediately if this file is executed directly
if (require.main === module) {
    runExercise2();
}