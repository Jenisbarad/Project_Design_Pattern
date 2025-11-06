export enum LogLevel {
    ERROR = 'ERROR',
    WARN = 'WARN',
    INFO = 'INFO',
    DEBUG = 'DEBUG'
}

export class Logger {
    private static instance: Logger;
    private logs: string[] = [];

    private constructor() { }

    public static getInstance(): Logger {
        if (!Logger.instance) {
            Logger.instance = new Logger();
        }
        return Logger.instance;
    }

    private formatMessage(level: LogLevel, message: string): string {
        const timestamp = new Date().toISOString();
        return `[${timestamp}] ${level}: ${message}`;
    }

    public error(message: string): void {
        const formatted = this.formatMessage(LogLevel.ERROR, message);
        console.error(formatted);
        this.logs.push(formatted);
    }

    public warn(message: string): void {
        const formatted = this.formatMessage(LogLevel.WARN, message);
        console.warn(formatted);
        this.logs.push(formatted);
    }

    public info(message: string): void {
        const formatted = this.formatMessage(LogLevel.INFO, message);
        console.log(formatted);
        this.logs.push(formatted);
    }

    public debug(message: string): void {
        const formatted = this.formatMessage(LogLevel.DEBUG, message);
        console.log(formatted);
        this.logs.push(formatted);
    }

    public getLogs(): string[] {
        return [...this.logs];
    }

    public clearLogs(): void {
        this.logs = [];
    }
}

export const logger = Logger.getInstance();