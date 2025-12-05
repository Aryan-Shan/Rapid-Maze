import type { MazeData, RobotState, Direction, Cell } from './types';

export class RobotLogic {
    private maze: MazeData;
    private robot: RobotState;

    constructor(maze: MazeData, initialRobotState: RobotState) {
        this.maze = maze;
        this.robot = { ...initialRobotState };
    }

    getState(): RobotState {
        return { ...this.robot };
    }

    // Helpers
    private getForwardOffset(dir: Direction): { dx: number, dy: number } {
        switch (dir) {
            case 'N': return { dx: 0, dy: -1 };
            case 'E': return { dx: 1, dy: 0 };
            case 'S': return { dx: 0, dy: 1 };
            case 'W': return { dx: -1, dy: 0 };
        }
    }

    private getCurrentCell(): Cell {
        return this.maze.grid[this.robot.y][this.robot.x];
    }

    // Actions
    turnLeft() {
        const dirs: Direction[] = ['N', 'E', 'S', 'W'];
        const idx = dirs.indexOf(this.robot.direction);
        this.robot.direction = dirs[(idx + 3) % 4];
    }

    turnRight() {
        const dirs: Direction[] = ['N', 'E', 'S', 'W'];
        const idx = dirs.indexOf(this.robot.direction);
        this.robot.direction = dirs[(idx + 1) % 4];
    }

    canMoveForward(): boolean {
        const cell = this.getCurrentCell();
        const dir = this.robot.direction;
        if (dir === 'N') return !cell.walls.top;
        if (dir === 'E') return !cell.walls.right;
        if (dir === 'S') return !cell.walls.bottom;
        if (dir === 'W') return !cell.walls.left;
        return false;
    }

    moveForward(): boolean {
        if (this.canMoveForward()) {
            const offset = this.getForwardOffset(this.robot.direction);
            this.robot.x += offset.dx;
            this.robot.y += offset.dy;
            return true;
        }
        return false;
    }

    // Sensors
    getDistance(relativeAngle: number): number {
        // relativeAngle: 0 = front, 90 = right, -90 = left
        // Map relative angle to absolute direction
        const dirs: Direction[] = ['N', 'E', 'S', 'W'];
        const currentIdx = dirs.indexOf(this.robot.direction);
        // 90 deg steps. 
        // relativeAngle should be multiple of 90 for this grid logic
        // +90 = +1 step index
        const step = Math.round(relativeAngle / 90);
        const lookDirIndex = (currentIdx + step + 4) % 4; // handle negative
        const lookDir = dirs[lookDirIndex];

        let distance = 0;
        let { x, y } = this.robot;
        const { dx, dy } = this.getForwardOffset(lookDir);

        // Casting ray
        while (true) {
            const cell = this.maze.grid[y][x];
            // Check if wall exists in lookDir
            let hasWall = false;
            if (lookDir === 'N') hasWall = cell.walls.top;
            if (lookDir === 'E') hasWall = cell.walls.right;
            if (lookDir === 'S') hasWall = cell.walls.bottom;
            if (lookDir === 'W') hasWall = cell.walls.left;

            if (hasWall) break;

            // Move to next cell
            x += dx;
            y += dy;

            // Boundary check (should cover by walls but just in case)
            if (x < 0 || y < 0 || x >= this.maze.width || y >= this.maze.height) break;

            distance++;
        }

        return distance;
    }
}
