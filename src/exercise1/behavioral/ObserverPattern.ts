import { logger } from '../../utils/Logger';

// Observer interface
interface StockObserver {
    update(stock: string, price: number): void;
}

// Subject interface
interface StockSubject {
    addObserver(observer: StockObserver): void;
    removeObserver(observer: StockObserver): void;
    notifyObservers(): void;
}

// Concrete Subject
export class StockPriceTracker implements StockSubject {
    private observers: StockObserver[] = [];
    private stocks: Map<string, number> = new Map();

    public addObserver(observer: StockObserver): void {
        this.observers.push(observer);
        logger.info(`Observer added to stock tracker. Total observers: ${this.observers.length}`);
    }

    public removeObserver(observer: StockObserver): void {
        const index = this.observers.indexOf(observer);
        if (index > -1) {
            this.observers.splice(index, 1);
            logger.info(`Observer removed from stock tracker. Total observers: ${this.observers.length}`);
        }
    }

    public notifyObservers(): void {
        for (const [stock, price] of this.stocks.entries()) {
            this.observers.forEach(observer => observer.update(stock, price));
        }
    }

    public updateStockPrice(stock: string, price: number): void {
        this.stocks.set(stock, price);
        logger.info(`Stock ${stock} price updated to $${price}`);
        this.notifyObservers();
    }

    public getStockPrice(stock: string): number | undefined {
        return this.stocks.get(stock);
    }
}

// Concrete Observers
export class EmailNotifier implements StockObserver {
    private name: string;

    constructor(name: string) {
        this.name = name;
    }

    public update(stock: string, price: number): void {
        console.log(`📧 ${this.name} received email: ${stock} is now $${price}`);
        logger.info(`Email notification sent to ${this.name} for ${stock} at $${price}`);
    }
}

export class SMSNotifier implements StockObserver {
    private phoneNumber: string;

    constructor(phoneNumber: string) {
        this.phoneNumber = phoneNumber;
    }

    public update(stock: string, price: number): void {
        console.log(`📱 SMS to ${this.phoneNumber}: ${stock} price alert: $${price}`);
        logger.info(`SMS notification sent to ${this.phoneNumber} for ${stock} at $${price}`);
    }
}

export class DashboardNotifier implements StockObserver {
    private dashboardId: string;

    constructor(dashboardId: string) {
        this.dashboardId = dashboardId;
    }

    public update(stock: string, price: number): void {
        console.log(`📊 Dashboard ${this.dashboardId} updated: ${stock} = $${price}`);
        logger.info(`Dashboard ${this.dashboardId} updated for ${stock} at $${price}`);
    }
}

// Demo function
export function demonstrateObserverPattern(): void {
    console.log('\n🔍 === OBSERVER PATTERN DEMO: Stock Price Notifier ===');

    try {
        // Create stock tracker
        const stockTracker = new StockPriceTracker();

        // Create observers
        const emailNotifier = new EmailNotifier('John Doe');
        const smsNotifier = new SMSNotifier('+1-555-0123');
        const dashboardNotifier = new DashboardNotifier('MAIN_DASHBOARD');

        // Subscribe observers
        stockTracker.addObserver(emailNotifier);
        stockTracker.addObserver(smsNotifier);
        stockTracker.addObserver(dashboardNotifier);

        // Simulate stock price updates
        console.log('\n📈 Updating stock prices...');
        stockTracker.updateStockPrice('AAPL', 150.25);
        stockTracker.updateStockPrice('GOOGL', 2800.50);
        stockTracker.updateStockPrice('TSLA', 800.75);

        console.log('\n📉 Price changes...');
        stockTracker.updateStockPrice('AAPL', 148.90);

        // Remove an observer and update
        console.log('\n❌ Removing SMS notifier...');
        stockTracker.removeObserver(smsNotifier);
        stockTracker.updateStockPrice('GOOGL', 2825.00);

    } catch (error) {
        logger.error(`Error in Observer Pattern demo: ${error}`);
        console.error('❌ Error occurred during Observer Pattern demonstration');
    }
}