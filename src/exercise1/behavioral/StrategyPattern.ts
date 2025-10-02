import { logger } from '../../utils/Logger';

// Strategy interface
interface PaymentStrategy {
    processPayment(amount: number): boolean;
    getPaymentType(): string;
}

// Concrete Strategies
export class CreditCardPayment implements PaymentStrategy {
    private cardNumber: string;
    private cvv: string;
    private expiryDate: string;

    constructor(cardNumber: string, cvv: string, expiryDate: string) {
        this.cardNumber = cardNumber;
        this.cvv = cvv;
        this.expiryDate = expiryDate;
    }

    public processPayment(amount: number): boolean {
        try {
            // Simulate credit card validation
            if (!this.validateCard()) {
                throw new Error('Invalid credit card details');
            }

            console.log(`💳 Processing credit card payment of $${amount}`);
            console.log(`   Card: ****-****-****-${this.cardNumber.slice(-4)}`);

            // Simulate processing delay
            const success = Math.random() > 0.1; // 90% success rate

            if (success) {
                console.log('✅ Credit card payment successful!');
                logger.info(`Credit card payment of $${amount} processed successfully`);
                return true;
            } else {
                throw new Error('Payment declined by bank');
            }
        } catch (error) {
            console.log(`❌ Credit card payment failed: ${error}`);
            logger.error(`Credit card payment failed: ${error}`);
            return false;
        }
    }

    public getPaymentType(): string {
        return 'Credit Card';
    }

    private validateCard(): boolean {
        return this.cardNumber.length === 16 &&
            this.cvv.length === 3 &&
            this.expiryDate.length === 5;
    }
}

export class PayPalPayment implements PaymentStrategy {
    private email: string;
    private password: string;

    constructor(email: string, password: string) {
        this.email = email;
        this.password = password;
    }

    public processPayment(amount: number): boolean {
        try {
            if (!this.validateCredentials()) {
                throw new Error('Invalid PayPal credentials');
            }

            console.log(`🏦 Processing PayPal payment of $${amount}`);
            console.log(`   Account: ${this.email}`);

            // Simulate processing
            const success = Math.random() > 0.05; // 95% success rate

            if (success) {
                console.log('✅ PayPal payment successful!');
                logger.info(`PayPal payment of $${amount} processed successfully`);
                return true;
            } else {
                throw new Error('Insufficient PayPal balance');
            }
        } catch (error) {
            console.log(`❌ PayPal payment failed: ${error}`);
            logger.error(`PayPal payment failed: ${error}`);
            return false;
        }
    }

    public getPaymentType(): string {
        return 'PayPal';
    }

    private validateCredentials(): boolean {
        return this.email.includes('@') && this.password.length >= 6;
    }
}

export class BankTransferPayment implements PaymentStrategy {
    private accountNumber: string;
    private routingNumber: string;

    constructor(accountNumber: string, routingNumber: string) {
        this.accountNumber = accountNumber;
        this.routingNumber = routingNumber;
    }

    public processPayment(amount: number): boolean {
        try {
            if (!this.validateBankDetails()) {
                throw new Error('Invalid bank account details');
            }

            console.log(`🏛️ Processing bank transfer of $${amount}`);
            console.log(`   Account: ****${this.accountNumber.slice(-4)}`);

            // Bank transfers are usually more reliable but slower
            const success = Math.random() > 0.02; // 98% success rate

            if (success) {
                console.log('✅ Bank transfer initiated successfully!');
                logger.info(`Bank transfer of $${amount} processed successfully`);
                return true;
            } else {
                throw new Error('Bank transfer failed - insufficient funds');
            }
        } catch (error) {
            console.log(`❌ Bank transfer failed: ${error}`);
            logger.error(`Bank transfer failed: ${error}`);
            return false;
        }
    }

    public getPaymentType(): string {
        return 'Bank Transfer';
    }

    private validateBankDetails(): boolean {
        return this.accountNumber.length >= 8 && this.routingNumber.length === 9;
    }
}

// Context class
export class PaymentProcessor {
    private strategy: PaymentStrategy;

    constructor(strategy: PaymentStrategy) {
        this.strategy = strategy;
    }

    public setPaymentStrategy(strategy: PaymentStrategy): void {
        this.strategy = strategy;
        logger.info(`Payment strategy changed to: ${strategy.getPaymentType()}`);
    }

    public executePayment(amount: number): boolean {
        if (amount <= 0) {
            console.log('❌ Invalid payment amount');
            logger.error('Invalid payment amount: must be greater than 0');
            return false;
        }

        console.log(`\n💰 Processing payment of $${amount} using ${this.strategy.getPaymentType()}`);
        return this.strategy.processPayment(amount);
    }

    public getCurrentPaymentMethod(): string {
        return this.strategy.getPaymentType();
    }
}

// Demo function
export function demonstrateStrategyPattern(): void {
    console.log('\n💳 === STRATEGY PATTERN DEMO: Payment Methods ===');

    try {
        // Create different payment strategies
        const creditCard = new CreditCardPayment('4532123456789012', '123', '12/25');
        const paypal = new PayPalPayment('user@example.com', 'password123');
        const bankTransfer = new BankTransferPayment('12345678901', '123456789');

        // Create payment processor with initial strategy
        const processor = new PaymentProcessor(creditCard);

        // Process payments with different strategies
        console.log('\n📊 Testing different payment methods...');

        // Credit Card Payment
        processor.executePayment(99.99);

        // Switch to PayPal
        console.log('\n🔄 Switching to PayPal...');
        processor.setPaymentStrategy(paypal);
        processor.executePayment(249.50);

        // Switch to Bank Transfer
        console.log('\n🔄 Switching to Bank Transfer...');
        processor.setPaymentStrategy(bankTransfer);
        processor.executePayment(1500.00);

        // Test error handling
        console.log('\n🧪 Testing error cases...');
        processor.executePayment(-10); // Invalid amount

        // Test with invalid credit card
        console.log('\n🧪 Testing invalid credit card...');
        const invalidCard = new CreditCardPayment('123', '12', '1/20');
        processor.setPaymentStrategy(invalidCard);
        processor.executePayment(50.00);

    } catch (error) {
        logger.error(`Error in Strategy Pattern demo: ${error}`);
        console.error('❌ Error occurred during Strategy Pattern demonstration');
    }
}