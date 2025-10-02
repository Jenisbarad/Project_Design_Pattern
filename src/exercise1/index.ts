import { logger } from '../utils/Logger';

// Import all design pattern demonstrations
import { demonstrateObserverPattern } from './behavioral/ObserverPattern';
import { demonstrateStrategyPattern } from './behavioral/StrategyPattern';
import { demonstrateSingletonPattern } from './creational/SingletonPattern';
import { demonstrateFactoryPattern } from './creational/FactoryPattern';
import { demonstrateAdapterPattern } from './structural/AdapterPattern';
import { demonstrateProxyPattern } from './structural/ProxyPattern';

/**
 * Exercise 1: Design Patterns Demonstration
 * 
 * This module demonstrates 6 different design patterns:
 * 
 * Behavioral Patterns (2):
 * 1. Observer Pattern - Stock price notification system
 * 2. Strategy Pattern - Payment processing with different methods
 * 
 * Creational Patterns (2):
 * 3. Singleton Pattern - Database connection manager
 * 4. Factory Pattern - Shape creation system
 * 
 * Structural Patterns (2):
 * 5. Adapter Pattern - Media player with format adapters
 * 6. Proxy Pattern - File system with access control
 */

export class DesignPatternShowcase {
    private static instance: DesignPatternShowcase;

    private constructor() {
        logger.info('Design Pattern Showcase initialized');
    }

    public static getInstance(): DesignPatternShowcase {
        if (!DesignPatternShowcase.instance) {
            DesignPatternShowcase.instance = new DesignPatternShowcase();
        }
        return DesignPatternShowcase.instance;
    }

    public runAllDemonstrations(): void {
        console.log('🎯 ===============================================');
        console.log('🎯 EXERCISE 1: DESIGN PATTERNS DEMONSTRATION');
        console.log('🎯 ===============================================');
        console.log('');
        console.log('📋 This demonstration showcases 6 different design patterns:');
        console.log('   • 2 Behavioral patterns (Observer, Strategy)');
        console.log('   • 2 Creational patterns (Singleton, Factory)');
        console.log('   • 2 Structural patterns (Adapter, Proxy)');
        console.log('');

        try {
            // Behavioral Patterns
            console.log('🧠 === BEHAVIORAL PATTERNS ===');
            this.runPatternDemo('Observer Pattern', demonstrateObserverPattern);
            this.runPatternDemo('Strategy Pattern', demonstrateStrategyPattern);

            // Creational Patterns  
            console.log('\n🏗️ === CREATIONAL PATTERNS ===');
            this.runPatternDemo('Singleton Pattern', demonstrateSingletonPattern);
            this.runPatternDemo('Factory Pattern', demonstrateFactoryPattern);

            // Structural Patterns
            console.log('\n🏛️ === STRUCTURAL PATTERNS ===');
            this.runPatternDemo('Adapter Pattern', demonstrateAdapterPattern);
            this.runPatternDemo('Proxy Pattern', demonstrateProxyPattern);

            console.log('\n🎉 ===============================================');
            console.log('🎉 ALL DESIGN PATTERNS DEMONSTRATED SUCCESSFULLY!');
            console.log('🎉 ===============================================');

        } catch (error) {
            logger.error(`Error in design pattern showcase: ${error}`);
            console.error('❌ An error occurred during the demonstration');
        }
    }

    public runSpecificPattern(patternName: string): void {
        const patterns: { [key: string]: () => void } = {
            'observer': demonstrateObserverPattern,
            'strategy': demonstrateStrategyPattern,
            'singleton': demonstrateSingletonPattern,
            'factory': demonstrateFactoryPattern,
            'adapter': demonstrateAdapterPattern,
            'proxy': demonstrateProxyPattern
        };

        const pattern = patterns[patternName.toLowerCase()];
        if (pattern) {
            console.log(`\n🎯 Running ${patternName} pattern demonstration...`);
            this.runPatternDemo(patternName, pattern);
        } else {
            console.log(`❌ Pattern '${patternName}' not found. Available patterns:`);
            console.log('   ' + Object.keys(patterns).join(', '));
        }
    }

    private runPatternDemo(patternName: string, demoFunction: () => void): void {
        try {
            console.log(`\n▶️ Starting ${patternName} demonstration...`);
            demoFunction();
            console.log(`✅ ${patternName} demonstration completed successfully!`);

        } catch (error) {
            console.log(`❌ Error in ${patternName} demonstration: ${error}`);
            logger.error(`${patternName} demo error: ${error}`);
        }
    }

    public showPatternSummary(): void {
        console.log('\n📚 DESIGN PATTERNS SUMMARY:');
        console.log('');

        console.log('🧠 BEHAVIORAL PATTERNS:');
        console.log('   1. Observer Pattern - Defines a subscription mechanism');
        console.log('      Use case: Stock price notification system');
        console.log('      Benefits: Loose coupling, dynamic subscription/unsubscription');
        console.log('');
        console.log('   2. Strategy Pattern - Defines a family of algorithms');
        console.log('      Use case: Payment processing with different methods');
        console.log('      Benefits: Runtime algorithm selection, easy extension');
        console.log('');

        console.log('🏗️ CREATIONAL PATTERNS:');
        console.log('   3. Singleton Pattern - Ensures single instance creation');
        console.log('      Use case: Database connection manager');
        console.log('      Benefits: Controlled instantiation, global access point');
        console.log('');
        console.log('   4. Factory Pattern - Creates objects without specifying exact classes');
        console.log('      Use case: Shape creation system');
        console.log('      Benefits: Decoupled object creation, easy extension');
        console.log('');

        console.log('🏛️ STRUCTURAL PATTERNS:');
        console.log('   5. Adapter Pattern - Allows incompatible interfaces to work together');
        console.log('      Use case: Media player with format adapters');
        console.log('      Benefits: Interface compatibility, code reuse');
        console.log('');
        console.log('   6. Proxy Pattern - Provides placeholder/surrogate for another object');
        console.log('      Use case: File system with access control');
        console.log('      Benefits: Access control, lazy loading, caching');
        console.log('');
    }
}

// Main execution function
export function runExercise1(): void {
    const showcase = DesignPatternShowcase.getInstance();
    showcase.runAllDemonstrations();
    showcase.showPatternSummary();
}

// Run immediately if this file is executed directly
if (require.main === module) {
    runExercise1();
}