import { logger } from '../../utils/Logger';

// Subject interface
export interface FileSystem {
    readFile(fileName: string): string;
    writeFile(fileName: string, content: string): boolean;
    deleteFile(fileName: string): boolean;
    listFiles(): string[];
}

// User role enumeration
export enum UserRole {
    ADMIN = 'ADMIN',
    USER = 'USER',
    GUEST = 'GUEST'
}

// Permission enumeration
export enum Permission {
    READ = 'READ',
    WRITE = 'WRITE',
    DELETE = 'DELETE',
    LIST = 'LIST'
}

// User class
export class User {
    private name: string;
    private role: UserRole;
    private permissions: Permission[];

    constructor(name: string, role: UserRole) {
        this.name = name;
        this.role = role;
        this.permissions = this.getPermissionsForRole(role);
    }

    private getPermissionsForRole(role: UserRole): Permission[] {
        switch (role) {
            case UserRole.ADMIN:
                return [Permission.READ, Permission.WRITE, Permission.DELETE, Permission.LIST];
            case UserRole.USER:
                return [Permission.READ, Permission.WRITE, Permission.LIST];
            case UserRole.GUEST:
                return [Permission.READ, Permission.LIST];
            default:
                return [];
        }
    }

    public getName(): string {
        return this.name;
    }

    public getRole(): UserRole {
        return this.role;
    }

    public hasPermission(permission: Permission): boolean {
        return this.permissions.includes(permission);
    }

    public getPermissions(): Permission[] {
        return [...this.permissions];
    }
}

// Real Subject - Actual File System
export class RealFileSystem implements FileSystem {
    private files: Map<string, string> = new Map();

    constructor() {
        // Initialize with some dummy files
        this.files.set('public.txt', 'This is a public file content.');
        this.files.set('private.txt', 'This is a private file with sensitive data.');
        this.files.set('config.ini', '[database]\nhost=localhost\nuser=admin\npassword=secret');
        this.files.set('readme.md', '# Welcome\nThis is the readme file.');

        logger.info('RealFileSystem initialized with sample files');
    }

    public readFile(fileName: string): string {
        try {
            if (!this.files.has(fileName)) {
                throw new Error(`File not found: ${fileName}`);
            }

            const content = this.files.get(fileName)!;
            console.log(`📖 Reading file: ${fileName} (${content.length} characters)`);
            logger.info(`File read: ${fileName}`);
            return content;

        } catch (error) {
            logger.error(`File read error: ${error}`);
            throw error;
        }
    }

    public writeFile(fileName: string, content: string): boolean {
        try {
            this.files.set(fileName, content);
            console.log(`✏️ Written file: ${fileName} (${content.length} characters)`);
            logger.info(`File written: ${fileName}`);
            return true;

        } catch (error) {
            logger.error(`File write error: ${error}`);
            return false;
        }
    }

    public deleteFile(fileName: string): boolean {
        try {
            if (!this.files.has(fileName)) {
                throw new Error(`File not found: ${fileName}`);
            }

            this.files.delete(fileName);
            console.log(`🗑️ Deleted file: ${fileName}`);
            logger.info(`File deleted: ${fileName}`);
            return true;

        } catch (error) {
            logger.error(`File delete error: ${error}`);
            return false;
        }
    }

    public listFiles(): string[] {
        const fileList = Array.from(this.files.keys());
        console.log(`📋 Listing ${fileList.length} files: ${fileList.join(', ')}`);
        logger.info(`Files listed: ${fileList.length} files`);
        return fileList;
    }
}

// Proxy - File System with Access Control
export class FileSystemProxy implements FileSystem {
    private realFileSystem: RealFileSystem;
    private currentUser: User | null = null;
    private accessLog: string[] = [];

    constructor() {
        this.realFileSystem = new RealFileSystem();
        logger.info('FileSystemProxy initialized');
    }

    public setCurrentUser(user: User): void {
        this.currentUser = user;
        console.log(`👤 User logged in: ${user.getName()} (${user.getRole()})`);
        console.log(`   Permissions: ${user.getPermissions().join(', ')}`);
        this.logAccess(`User login: ${user.getName()} (${user.getRole()})`);
        logger.info(`User set: ${user.getName()} with role ${user.getRole()}`);
    }

    public logout(): void {
        if (this.currentUser) {
            const userName = this.currentUser.getName();
            this.currentUser = null;
            console.log(`👋 User logged out: ${userName}`);
            this.logAccess(`User logout: ${userName}`);
            logger.info(`User logged out: ${userName}`);
        }
    }

    private checkAccess(operation: Permission): boolean {
        if (!this.currentUser) {
            console.log('❌ Access denied: No user logged in');
            this.logAccess(`Access denied: No user logged in for ${operation}`);
            return false;
        }

        if (!this.currentUser.hasPermission(operation)) {
            console.log(`❌ Access denied: ${this.currentUser.getName()} lacks ${operation} permission`);
            this.logAccess(`Access denied: ${this.currentUser.getName()} lacks ${operation} permission`);
            return false;
        }

        return true;
    }

    private logAccess(action: string): void {
        const timestamp = new Date().toISOString();
        const logEntry = `[${timestamp}] ${action}`;
        this.accessLog.push(logEntry);
        logger.debug(`Access log: ${logEntry}`);
    }

    public readFile(fileName: string): string {
        try {
            if (!this.checkAccess(Permission.READ)) {
                throw new Error('Access denied: Insufficient permissions to read file');
            }

            this.logAccess(`${this.currentUser!.getName()} read file: ${fileName}`);
            return this.realFileSystem.readFile(fileName);

        } catch (error) {
            this.logAccess(`Failed read attempt: ${fileName} - ${error}`);
            throw error;
        }
    }

    public writeFile(fileName: string, content: string): boolean {
        try {
            if (!this.checkAccess(Permission.WRITE)) {
                throw new Error('Access denied: Insufficient permissions to write file');
            }

            // Additional security check for sensitive files
            if (fileName.toLowerCase().includes('config') || fileName.toLowerCase().includes('private')) {
                if (this.currentUser!.getRole() !== UserRole.ADMIN) {
                    console.log(`❌ Access denied: Only admins can modify sensitive files`);
                    this.logAccess(`Blocked sensitive file write: ${this.currentUser!.getName()} tried to write ${fileName}`);
                    throw new Error('Access denied: Only administrators can modify sensitive files');
                }
            }

            this.logAccess(`${this.currentUser!.getName()} wrote file: ${fileName}`);
            return this.realFileSystem.writeFile(fileName, content);

        } catch (error) {
            this.logAccess(`Failed write attempt: ${fileName} - ${error}`);
            throw error;
        }
    }

    public deleteFile(fileName: string): boolean {
        try {
            if (!this.checkAccess(Permission.DELETE)) {
                throw new Error('Access denied: Insufficient permissions to delete file');
            }

            // Additional protection for critical files
            if (fileName.toLowerCase().includes('config') || fileName.toLowerCase().includes('system')) {
                if (this.currentUser!.getRole() !== UserRole.ADMIN) {
                    console.log(`❌ Access denied: Only admins can delete critical files`);
                    this.logAccess(`Blocked critical file deletion: ${this.currentUser!.getName()} tried to delete ${fileName}`);
                    throw new Error('Access denied: Only administrators can delete critical files');
                }
            }

            this.logAccess(`${this.currentUser!.getName()} deleted file: ${fileName}`);
            return this.realFileSystem.deleteFile(fileName);

        } catch (error) {
            this.logAccess(`Failed delete attempt: ${fileName} - ${error}`);
            throw error;
        }
    }

    public listFiles(): string[] {
        try {
            if (!this.checkAccess(Permission.LIST)) {
                throw new Error('Access denied: Insufficient permissions to list files');
            }

            this.logAccess(`${this.currentUser!.getName()} listed files`);
            return this.realFileSystem.listFiles();

        } catch (error) {
            this.logAccess(`Failed list attempt - ${error}`);
            throw error;
        }
    }

    public getAccessLog(): string[] {
        if (!this.currentUser || this.currentUser.getRole() !== UserRole.ADMIN) {
            console.log('❌ Access denied: Only admins can view access logs');
            return [];
        }

        return [...this.accessLog];
    }

    public showAccessLog(): void {
        const logs = this.getAccessLog();
        if (logs.length === 0) {
            console.log('📊 No access logs available or insufficient permissions');
            return;
        }

        console.log('\n📊 Access Log:');
        logs.forEach((log, index) => {
            console.log(`   ${index + 1}. ${log}`);
        });
    }
}

// Demo function
export function demonstrateProxyPattern(): void {
    console.log('\n🛡️ === PROXY PATTERN DEMO: File Access Control ===');

    try {
        // Create users with different roles
        const admin = new User('Alice Admin', UserRole.ADMIN);
        const regularUser = new User('Bob User', UserRole.USER);
        const guest = new User('Charlie Guest', UserRole.GUEST);

        // Create proxy file system
        const fileSystem = new FileSystemProxy();

        console.log('\n👥 Created users with different permission levels:');
        [admin, regularUser, guest].forEach(user => {
            console.log(`   ${user.getName()} (${user.getRole()}): ${user.getPermissions().join(', ')}`);
        });

        // Test without login
        console.log('\n🚫 Testing access without login:');
        try {
            fileSystem.listFiles();
        } catch (error) {
            console.log(`Expected error: ${error}`);
        }

        // Test guest access
        console.log('\n👤 Testing guest access:');
        fileSystem.setCurrentUser(guest);

        try {
            fileSystem.listFiles();
            fileSystem.readFile('readme.md');

            // Guest cannot write
            fileSystem.writeFile('guest-file.txt', 'Guest content');
        } catch (error) {
            console.log(`Expected error: ${error}`);
        }

        fileSystem.logout();

        // Test regular user access
        console.log('\n👤 Testing regular user access:');
        fileSystem.setCurrentUser(regularUser);

        try {
            fileSystem.listFiles();
            fileSystem.readFile('public.txt');
            fileSystem.writeFile('user-file.txt', 'User created content');

            // User cannot delete
            fileSystem.deleteFile('public.txt');
        } catch (error) {
            console.log(`Expected error: ${error}`);
        }

        try {
            // User cannot modify sensitive files
            fileSystem.writeFile('config.ini', 'modified config');
        } catch (error) {
            console.log(`Expected error: ${error}`);
        }

        // Test admin access
        console.log('\n👤 Testing admin access:');
        fileSystem.setCurrentUser(admin);

        fileSystem.listFiles();
        fileSystem.readFile('private.txt');
        fileSystem.writeFile('admin-file.txt', 'Admin content');
        fileSystem.writeFile('config.ini', '[database]\nhost=newhost\nuser=newuser');
        fileSystem.deleteFile('user-file.txt');

        // Show final file list
        console.log('\n📁 Final file listing:');
        fileSystem.listFiles();

        // Show access log (admin only)
        fileSystem.showAccessLog();

        // Test log access with different user
        fileSystem.setCurrentUser(regularUser);
        console.log('\n🔍 Regular user trying to access logs:');
        fileSystem.showAccessLog();

        console.log('\n✅ Proxy Pattern demonstration completed successfully!');

    } catch (error) {
        logger.error(`Error in Proxy Pattern demo: ${error}`);
        console.error('❌ Error occurred during Proxy Pattern demonstration');
    }
}