import { ConsoleInterface } from './ConsoleInterface';
import { ScheduleManager } from './services/ScheduleManager';
import { logger } from '../utils/Logger';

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
            console.log('\nStarting Astronaut Daily Schedule Organizer...');
            this.showSystemInfo();
            this.consoleInterface.start();
            console.log('\nApplication completed successfully!');
        } catch (error) {
            console.log(' Application error:', error);
            logger.error(`Application error: ${error}`);
        }
    }

    private showSystemInfo(): void {
        console.log('\n System Information:');
        console.log('   Design Patterns Implemented:');
        console.log('    Singleton Pattern - Schedule Manager');
        console.log('    Factory Pattern - Task Creation');
        console.log('    Observer Pattern - Event Notifications');
        console.log('');
        console.log('   Key Features:');
        console.log('    CRUD Operations (Create, Read, Update, Delete)');
        console.log('    Conflict Detection & Resolution');
        console.log('    Task Templates & Categories');
        console.log('    Priority Management');
        console.log('    Real-time Notifications');
        console.log('    Comprehensive Error Handling');
        console.log('    Performance Optimization');
        console.log('    Logging & Analytics');
    }
}

// Start the application
const organizer = new AstronautScheduleOrganizer();
organizer.run();
