import { logger } from '../../utils/Logger';

// Database configuration interface
interface DatabaseConfig {
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
}

// Connection status enum
export enum ConnectionStatus {
    DISCONNECTED = 'DISCONNECTED',
    CONNECTING = 'CONNECTING',
    CONNECTED = 'CONNECTED',
    ERROR = 'ERROR'
}

// Singleton Database Connection Manager
export class DatabaseConnection {
    private static instance: DatabaseConnection;
    private config: DatabaseConfig | null = null;
    private status: ConnectionStatus = ConnectionStatus.DISCONNECTED;
    private connectionId: string | null = null;
    private queryCount: number = 0;
    private connectionTime: Date | null = null;

    // Private constructor prevents direct instantiation
    private constructor() {
        logger.info('DatabaseConnection instance created');
    }

    // Static method to get the singleton instance
    public static getInstance(): DatabaseConnection {
        if (!DatabaseConnection.instance) {
            DatabaseConnection.instance = new DatabaseConnection();
            logger.info('New DatabaseConnection singleton instance created');
        } else {
            logger.debug('Returning existing DatabaseConnection singleton instance');
        }
        return DatabaseConnection.instance;
    }

    // Connect to database
    public connect(config: DatabaseConfig): boolean {
        try {
            if (this.status === ConnectionStatus.CONNECTED) {
                console.log('⚠️ Already connected to database');
                logger.warn('Attempt to connect when already connected');
                return true;
            }

            console.log('🔄 Connecting to database...');
            this.status = ConnectionStatus.CONNECTING;
            this.config = config;

            // Simulate connection process
            if (!this.validateConfig(config)) {
                throw new Error('Invalid database configuration');
            }

            // Simulate connection delay
            this.simulateConnectionDelay();

            // Generate unique connection ID
            this.connectionId = `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            this.status = ConnectionStatus.CONNECTED;
            this.connectionTime = new Date();

            console.log(`✅ Successfully connected to database: ${config.host}:${config.port}/${config.database}`);
            console.log(`   Connection ID: ${this.connectionId}`);

            logger.info(`Database connection established: ${config.host}:${config.port}/${config.database}`);
            return true;

        } catch (error) {
            this.status = ConnectionStatus.ERROR;
            console.log(`❌ Database connection failed: ${error}`);
            logger.error(`Database connection failed: ${error}`);
            return false;
        }
    }

    // Disconnect from database
    public disconnect(): boolean {
        try {
            if (this.status === ConnectionStatus.DISCONNECTED) {
                console.log('⚠️ Database is not connected');
                return true;
            }

            console.log('🔌 Disconnecting from database...');

            // Simulate disconnection process
            this.connectionId = null;
            this.config = null;
            this.status = ConnectionStatus.DISCONNECTED;
            this.connectionTime = null;
            this.queryCount = 0;

            console.log('✅ Successfully disconnected from database');
            logger.info('Database disconnected successfully');
            return true;

        } catch (error) {
            console.log(`❌ Error during disconnection: ${error}`);
            logger.error(`Database disconnection error: ${error}`);
            return false;
        }
    }

    // Execute a query
    public executeQuery(query: string): any {
        try {
            if (this.status !== ConnectionStatus.CONNECTED) {
                throw new Error('Database is not connected');
            }

            if (!query || query.trim().length === 0) {
                throw new Error('Query cannot be empty');
            }

            this.queryCount++;
            console.log(`📊 Executing query #${this.queryCount}: ${query.substring(0, 50)}${query.length > 50 ? '...' : ''}`);

            // Simulate query execution
            const result = this.simulateQueryExecution(query);

            console.log(`✅ Query executed successfully. Rows affected: ${result.rowsAffected}`);
            logger.info(`Query executed: ${query.substring(0, 100)} | Rows affected: ${result.rowsAffected}`);

            return result;

        } catch (error) {
            console.log(`❌ Query execution failed: ${error}`);
            logger.error(`Query execution failed: ${error}`);
            throw error;
        }
    }

    // Get connection status and information
    public getConnectionInfo(): any {
        return {
            status: this.status,
            connectionId: this.connectionId,
            config: this.config ? {
                host: this.config.host,
                port: this.config.port,
                database: this.config.database,
                username: this.config.username
                // Note: password is omitted for security
            } : null,
            queryCount: this.queryCount,
            connectionTime: this.connectionTime,
            uptime: this.connectionTime ? Date.now() - this.connectionTime.getTime() : 0
        };
    }

    // Check if connected
    public isConnected(): boolean {
        return this.status === ConnectionStatus.CONNECTED;
    }

    // Private helper methods
    private validateConfig(config: DatabaseConfig): boolean {
        return !!(config.host && config.port > 0 && config.username && config.database);
    }

    private simulateConnectionDelay(): void {
        // Simulate connection time
        const start = Date.now();
        while (Date.now() - start < 100) {
            // Busy wait for 100ms to simulate connection delay
        }
    }

    private simulateQueryExecution(query: string): any {
        // Simulate different query types
        const queryType = query.trim().toUpperCase().split(' ')[0];

        switch (queryType) {
            case 'SELECT':
                return {
                    type: 'SELECT',
                    rowsAffected: Math.floor(Math.random() * 100) + 1,
                    data: ['sample', 'data', 'rows']
                };
            case 'INSERT':
                return {
                    type: 'INSERT',
                    rowsAffected: 1,
                    insertId: Math.floor(Math.random() * 1000) + 1
                };
            case 'UPDATE':
                return {
                    type: 'UPDATE',
                    rowsAffected: Math.floor(Math.random() * 10) + 1
                };
            case 'DELETE':
                return {
                    type: 'DELETE',
                    rowsAffected: Math.floor(Math.random() * 5) + 1
                };
            default:
                return {
                    type: 'OTHER',
                    rowsAffected: 0
                };
        }
    }

    // Reset singleton (for testing purposes - not recommended in production)
    public static resetInstance(): void {
        DatabaseConnection.instance = null as any;
        logger.warn('DatabaseConnection singleton instance reset (testing only)');
    }
}

// Demo function
export function demonstrateSingletonPattern(): void {
    console.log('\n🗄️ === SINGLETON PATTERN DEMO: Database Connection ===');

    try {
        console.log('\n📋 Testing Singleton behavior...');

        // Get multiple instances and verify they're the same
        const db1 = DatabaseConnection.getInstance();
        const db2 = DatabaseConnection.getInstance();
        const db3 = DatabaseConnection.getInstance();

        console.log(`Instance 1 === Instance 2: ${db1 === db2}`);
        console.log(`Instance 2 === Instance 3: ${db2 === db3}`);
        console.log(`All instances are identical: ${db1 === db2 && db2 === db3}`);

        // Test database operations
        console.log('\n🔗 Testing database connection...');

        const config: DatabaseConfig = {
            host: 'localhost',
            port: 5432,
            username: 'admin',
            password: 'secret123',
            database: 'production_db'
        };

        // Connect to database
        const connected = db1.connect(config);

        if (connected) {
            // Show connection info
            const info = db1.getConnectionInfo();
            console.log('📊 Connection Info:', JSON.stringify(info, null, 2));

            // Execute some queries
            console.log('\n📝 Executing sample queries...');
            db1.executeQuery('SELECT * FROM users WHERE active = true');
            db2.executeQuery('INSERT INTO logs (message, timestamp) VALUES (?, ?)');
            db3.executeQuery('UPDATE users SET last_login = NOW() WHERE id = 123');

            // Verify all instances share the same query count
            const finalInfo = db1.getConnectionInfo();
            console.log(`\n📈 Total queries executed: ${finalInfo.queryCount}`);

            // Test that all instances show the same state
            console.log(`DB1 connected: ${db1.isConnected()}`);
            console.log(`DB2 connected: ${db2.isConnected()}`);
            console.log(`DB3 connected: ${db3.isConnected()}`);

            // Disconnect
            console.log('\n🔌 Disconnecting...');
            db1.disconnect();

            // Verify all instances reflect the disconnected state
            console.log(`After disconnect - DB1 connected: ${db1.isConnected()}`);
            console.log(`After disconnect - DB2 connected: ${db2.isConnected()}`);
            console.log(`After disconnect - DB3 connected: ${db3.isConnected()}`);
        }

    } catch (error) {
        logger.error(`Error in Singleton Pattern demo: ${error}`);
        console.error('❌ Error occurred during Singleton Pattern demonstration');
    }
}