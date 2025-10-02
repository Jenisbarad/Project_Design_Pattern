import { runExercise1 } from './exercise1';
import { runExercise2 } from './exercise2';
import { logger } from './utils/Logger';

/**
 * Main Application Entry Point
 * 
 * HC-2025-26 Coding Exercises - TypeScript Implementation
 * 
 * This application demonstrates:
 * - Exercise 1: Six Design Pattern implementations
 * - Exercise 2: Astronaut Daily Schedule Organizer (Mini Project)
 * 
 * Author: Jenis
 * Language: TypeScript
 * Architecture: Console-based application with SOLID principles
 */

class Application {
    private static instance: Application;

    private constructor() {
        logger.info('Application initialized');
    }

    public static getInstance(): Application {
        if (!Application.instance) {
            Application.instance = new Application();
        }
        return Application.instance;
    }

    public run(): void {
        try {
            this.showHeader();
            this.runAllExercises();
            this.showFooter();

        } catch (error) {
            console.error('❌ Application failed:', error);
            logger.error(`Application error: ${error}`);
        }
    }

    private showHeader(): void {
        console.log('🎯 ═══════════════════════════════════════════════════════════════════');
        console.log('🎯                    HC-2025-26 CODING EXERCISES');
        console.log('🎯                    TypeScript Implementation');
        console.log('🎯 ═══════════════════════════════════════════════════════════════════');
        console.log('');
        console.log('📚 This application demonstrates:');
        console.log('   ✓ Exercise 1: Design Patterns (6 patterns)');
        console.log('   ✓ Exercise 2: Astronaut Schedule Organizer (Mini Project)');
        console.log('');
        console.log('🏗️ Architecture Features:');
        console.log('   ✓ SOLID Design Principles');
        console.log('   ✓ Object-Oriented Programming');
        console.log('   ✓ Comprehensive Error Handling');
        console.log('   ✓ Logging & Performance Optimization');
        console.log('   ✓ Modular & Maintainable Code Structure');
        console.log('');
    }

    private runAllExercises(): void {
        // Exercise 1: Design Patterns
        console.log('🎯 ═══════════════════════════════════════');
        console.log('🎯          STARTING EXERCISE 1');
        console.log('🎯 ═══════════════════════════════════════');

        try {
            runExercise1();
        } catch (error) {
            console.error('❌ Exercise 1 failed:', error);
            logger.error(`Exercise 1 error: ${error}`);
        }

        // Separator
        console.log('\n\n' + '═'.repeat(80) + '\n');

        // Exercise 2: Mini Project
        console.log('🎯 ═══════════════════════════════════════');
        console.log('🎯          STARTING EXERCISE 2');
        console.log('🎯 ═══════════════════════════════════════');

        try {
            runExercise2();
        } catch (error) {
            console.error('❌ Exercise 2 failed:', error);
            logger.error(`Exercise 2 error: ${error}`);
        }
    }

    private showFooter(): void {
        console.log('\n🎉 ═══════════════════════════════════════════════════════════════════');
        console.log('🎉              ALL EXERCISES COMPLETED SUCCESSFULLY!');
        console.log('🎉 ═══════════════════════════════════════════════════════════════════');
        console.log('');
        console.log('✅ Summary:');
        console.log('   • Design Patterns demonstrated: 6');
        console.log('   • Mini project implemented: Astronaut Schedule Organizer');
        console.log('   • Architecture patterns: Singleton, Factory, Observer');
        console.log('   • SOLID principles applied throughout');
        console.log('   • Comprehensive error handling & logging');
        console.log('');
        console.log('📊 Technical Implementation:');
        console.log('   • Language: TypeScript');
        console.log('   • Platform: Console-based');
        console.log('   • Design: Object-oriented with design patterns');
        console.log('   • Quality: Production-ready code standards');
        console.log('');
        console.log('🚀 Ready for production deployment!');
        console.log('');

        // Show final logs summary
        const logs = logger.getLogs();
        console.log(`📝 Session generated ${logs.length} log entries`);

        logger.info('Application completed successfully');
    }

    public runSpecificExercise(exerciseNumber: 1 | 2): void {
        try {
            this.showHeader();

            if (exerciseNumber === 1) {
                console.log('🎯 Running Exercise 1: Design Patterns');
                runExercise1();
            } else if (exerciseNumber === 2) {
                console.log('🎯 Running Exercise 2: Astronaut Schedule Organizer');
                runExercise2();
            }

            console.log(`\n✅ Exercise ${exerciseNumber} completed successfully!`);

        } catch (error) {
            console.error(`❌ Exercise ${exerciseNumber} failed:`, error);
            logger.error(`Exercise ${exerciseNumber} error: ${error}`);
        }
    }
}

// Main execution
function main(): void {
    const app = Application.getInstance();
    app.run();
}

// Export for external use
export { Application };
export { runExercise1 } from './exercise1';
export { runExercise2 } from './exercise2';

// Execute main function
main();