import { logger } from '../../utils/Logger';

// Abstract Product
export abstract class Shape {
    protected name: string;
    protected color: string;

    constructor(name: string, color: string = 'black') {
        this.name = name;
        this.color = color;
    }

    abstract calculateArea(): number;
    abstract calculatePerimeter(): number;
    abstract draw(): void;

    public getInfo(): string {
        return `${this.color} ${this.name} - Area: ${this.calculateArea().toFixed(2)}, Perimeter: ${this.calculatePerimeter().toFixed(2)}`;
    }

    public getName(): string {
        return this.name;
    }

    public getColor(): string {
        return this.color;
    }
}

// Concrete Products
export class Circle extends Shape {
    private radius: number;

    constructor(radius: number, color: string = 'black') {
        super('Circle', color);
        this.radius = radius;
    }

    public calculateArea(): number {
        return Math.PI * this.radius * this.radius;
    }

    public calculatePerimeter(): number {
        return 2 * Math.PI * this.radius;
    }

    public draw(): void {
        console.log(`🔵 Drawing a ${this.color} circle with radius ${this.radius}`);
        console.log(`   Area: ${this.calculateArea().toFixed(2)} square units`);
        console.log(`   Circumference: ${this.calculatePerimeter().toFixed(2)} units`);
    }

    public getRadius(): number {
        return this.radius;
    }
}

export class Rectangle extends Shape {
    private width: number;
    private height: number;

    constructor(width: number, height: number, color: string = 'black') {
        super('Rectangle', color);
        this.width = width;
        this.height = height;
    }

    public calculateArea(): number {
        return this.width * this.height;
    }

    public calculatePerimeter(): number {
        return 2 * (this.width + this.height);
    }

    public draw(): void {
        console.log(`🟦 Drawing a ${this.color} rectangle ${this.width}x${this.height}`);
        console.log(`   Area: ${this.calculateArea().toFixed(2)} square units`);
        console.log(`   Perimeter: ${this.calculatePerimeter().toFixed(2)} units`);
    }

    public getWidth(): number {
        return this.width;
    }

    public getHeight(): number {
        return this.height;
    }
}

export class Triangle extends Shape {
    private base: number;
    private height: number;
    private sideA: number;
    private sideB: number;

    constructor(base: number, height: number, sideA: number, sideB: number, color: string = 'black') {
        super('Triangle', color);
        this.base = base;
        this.height = height;
        this.sideA = sideA;
        this.sideB = sideB;
    }

    public calculateArea(): number {
        return 0.5 * this.base * this.height;
    }

    public calculatePerimeter(): number {
        return this.base + this.sideA + this.sideB;
    }

    public draw(): void {
        console.log(`🔺 Drawing a ${this.color} triangle`);
        console.log(`   Base: ${this.base}, Height: ${this.height}`);
        console.log(`   Area: ${this.calculateArea().toFixed(2)} square units`);
        console.log(`   Perimeter: ${this.calculatePerimeter().toFixed(2)} units`);
    }

    public getBase(): number {
        return this.base;
    }

    public getTriangleHeight(): number {
        return this.height;
    }
}

// Shape type enumeration
export enum ShapeType {
    CIRCLE = 'CIRCLE',
    RECTANGLE = 'RECTANGLE',
    TRIANGLE = 'TRIANGLE'
}

// Factory interface
export interface ShapeFactory {
    createShape(type: ShapeType, parameters: any[], color?: string): Shape;
}

// Concrete Factory
export class GeometricShapeFactory implements ShapeFactory {
    private static instance: GeometricShapeFactory;

    private constructor() { }

    public static getInstance(): GeometricShapeFactory {
        if (!GeometricShapeFactory.instance) {
            GeometricShapeFactory.instance = new GeometricShapeFactory();
            logger.info('GeometricShapeFactory instance created');
        }
        return GeometricShapeFactory.instance;
    }

    public createShape(type: ShapeType, parameters: number[], color: string = 'black'): Shape {
        try {
            logger.info(`Creating ${type} shape with parameters: [${parameters.join(', ')}], color: ${color}`);

            switch (type) {
                case ShapeType.CIRCLE:
                    if (parameters.length !== 1) {
                        throw new Error('Circle requires exactly 1 parameter (radius)');
                    }
                    if (parameters[0] <= 0) {
                        throw new Error('Circle radius must be positive');
                    }
                    return new Circle(parameters[0], color);

                case ShapeType.RECTANGLE:
                    if (parameters.length !== 2) {
                        throw new Error('Rectangle requires exactly 2 parameters (width, height)');
                    }
                    if (parameters[0] <= 0 || parameters[1] <= 0) {
                        throw new Error('Rectangle dimensions must be positive');
                    }
                    return new Rectangle(parameters[0], parameters[1], color);

                case ShapeType.TRIANGLE:
                    if (parameters.length !== 4) {
                        throw new Error('Triangle requires exactly 4 parameters (base, height, sideA, sideB)');
                    }
                    if (parameters.some(param => param <= 0)) {
                        throw new Error('All triangle dimensions must be positive');
                    }
                    return new Triangle(parameters[0], parameters[1], parameters[2], parameters[3], color);

                default:
                    throw new Error(`Unsupported shape type: ${type}`);
            }
        } catch (error) {
            logger.error(`Error creating shape: ${error}`);
            throw error;
        }
    }

    public getSupportedShapes(): ShapeType[] {
        return [ShapeType.CIRCLE, ShapeType.RECTANGLE, ShapeType.TRIANGLE];
    }

    public getShapeRequirements(type: ShapeType): string {
        switch (type) {
            case ShapeType.CIRCLE:
                return 'Circle requires: [radius]';
            case ShapeType.RECTANGLE:
                return 'Rectangle requires: [width, height]';
            case ShapeType.TRIANGLE:
                return 'Triangle requires: [base, height, sideA, sideB]';
            default:
                return 'Unknown shape type';
        }
    }
}

// Shape Collection Manager
export class ShapeCollection {
    private shapes: Shape[] = [];
    private factory: GeometricShapeFactory;

    constructor() {
        this.factory = GeometricShapeFactory.getInstance();
    }

    public addShape(type: ShapeType, parameters: number[], color?: string): void {
        try {
            const shape = this.factory.createShape(type, parameters, color);
            this.shapes.push(shape);
            console.log(`✅ Added ${shape.getName()} to collection`);
            logger.info(`Shape added to collection: ${shape.getInfo()}`);
        } catch (error) {
            console.log(`❌ Failed to add shape: ${error}`);
            logger.error(`Failed to add shape: ${error}`);
        }
    }

    public drawAllShapes(): void {
        if (this.shapes.length === 0) {
            console.log('📭 No shapes in collection');
            return;
        }

        console.log(`\n🎨 Drawing all shapes in collection (${this.shapes.length} shapes):`);
        this.shapes.forEach((shape, index) => {
            console.log(`\n--- Shape ${index + 1} ---`);
            shape.draw();
        });
    }

    public getTotalArea(): number {
        return this.shapes.reduce((total, shape) => total + shape.calculateArea(), 0);
    }

    public getTotalPerimeter(): number {
        return this.shapes.reduce((total, shape) => total + shape.calculatePerimeter(), 0);
    }

    public getShapeCount(): number {
        return this.shapes.length;
    }

    public getShapesSummary(): void {
        console.log('\n📊 Collection Summary:');
        console.log(`   Total shapes: ${this.shapes.length}`);
        console.log(`   Total area: ${this.getTotalArea().toFixed(2)} square units`);
        console.log(`   Total perimeter: ${this.getTotalPerimeter().toFixed(2)} units`);

        // Count by type
        const counts = this.shapes.reduce((acc, shape) => {
            acc[shape.getName()] = (acc[shape.getName()] || 0) + 1;
            return acc;
        }, {} as { [key: string]: number });

        console.log('   Shape breakdown:');
        Object.entries(counts).forEach(([type, count]) => {
            console.log(`     ${type}: ${count}`);
        });
    }
}

// Demo function
export function demonstrateFactoryPattern(): void {
    console.log('\n🏭 === FACTORY PATTERN DEMO: Shape Creator ===');

    try {
        const factory = GeometricShapeFactory.getInstance();
        const collection = new ShapeCollection();

        // Show supported shapes and requirements
        console.log('\n📋 Supported shapes and their requirements:');
        factory.getSupportedShapes().forEach(shapeType => {
            console.log(`   ${factory.getShapeRequirements(shapeType)}`);
        });

        // Create various shapes using the factory
        console.log('\n🔨 Creating shapes using factory...');

        // Create circles
        collection.addShape(ShapeType.CIRCLE, [5], 'red');
        collection.addShape(ShapeType.CIRCLE, [3.5], 'blue');

        // Create rectangles
        collection.addShape(ShapeType.RECTANGLE, [4, 6], 'green');
        collection.addShape(ShapeType.RECTANGLE, [2.5, 8], 'yellow');

        // Create triangles
        collection.addShape(ShapeType.TRIANGLE, [6, 4, 5, 5], 'purple');
        collection.addShape(ShapeType.TRIANGLE, [3, 2.5, 3, 3], 'orange');

        // Test error handling
        console.log('\n🧪 Testing error cases...');
        collection.addShape(ShapeType.CIRCLE, []); // Missing parameters
        collection.addShape(ShapeType.RECTANGLE, [5]); // Insufficient parameters
        collection.addShape(ShapeType.CIRCLE, [-2]); // Invalid parameter

        // Draw all shapes
        collection.drawAllShapes();

        // Show summary
        collection.getShapesSummary();

        // Verify singleton behavior
        console.log('\n🔍 Verifying factory singleton behavior...');
        const factory2 = GeometricShapeFactory.getInstance();
        console.log(`Same factory instance: ${factory === factory2}`);

    } catch (error) {
        logger.error(`Error in Factory Pattern demo: ${error}`);
        console.error('❌ Error occurred during Factory Pattern demonstration');
    }
}