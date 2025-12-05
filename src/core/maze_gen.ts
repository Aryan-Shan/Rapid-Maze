import type { MazeData, Cell, Position, Direction } from './types';

function createEmptyGrid(width: number, height: number): Cell[][] {
    const grid: Cell[][] = [];
    for (let y = 0; y < height; y++) {
        const row: Cell[] = [];
        for (let x = 0; x < width; x++) {
            row.push({
                x,
                y,
                walls: { top: true, right: true, bottom: true, left: true },
                visited: false,
            });
        }
        grid.push(row);
    }
    return grid;
}

function getUnvisitedNeighbors(grid: Cell[][], cell: Cell): { dir: Direction, cell: Cell }[] {
    const neighbors: { dir: Direction, cell: Cell }[] = [];
    const { x, y } = cell;
    const height = grid.length;
    const width = grid[0].length;

    // Top
    if (y > 0 && !grid[y - 1][x].visited) neighbors.push({ dir: 'N', cell: grid[y - 1][x] });
    // Right
    if (x < width - 1 && !grid[y][x + 1].visited) neighbors.push({ dir: 'E', cell: grid[y][x + 1] });
    // Bottom
    if (y < height - 1 && !grid[y + 1][x].visited) neighbors.push({ dir: 'S', cell: grid[y + 1][x] });
    // Left
    if (x > 0 && !grid[y][x - 1].visited) neighbors.push({ dir: 'W', cell: grid[y][x - 1] });

    return neighbors;
}

function removeWall(current: Cell, next: Cell, dir: Direction) {
    if (dir === 'N') {
        current.walls.top = false;
        next.walls.bottom = false;
    } else if (dir === 'E') {
        current.walls.right = false;
        next.walls.left = false;
    } else if (dir === 'S') {
        current.walls.bottom = false;
        next.walls.top = false;
    } else if (dir === 'W') {
        current.walls.left = false;
        next.walls.right = false;
    }
}

export function generateMaze(width: number, height: number, seed?: number): MazeData {
    // Simple seed usage (not cryptographic)
    let random = Math.random;
    if (seed !== undefined) {
        let s = seed;
        random = () => {
            s = Math.sin(s) * 10000;
            return s - Math.floor(s);
        };
    }

    const grid = createEmptyGrid(width, height);
    const start: Position = { x: 0, y: height - 1 }; // Bottom-left
    const goal: Position = { x: width - 1, y: 0 }; // Top-right

    const stack: Cell[] = [];
    let current = grid[start.y][start.x];
    current.visited = true;

    // Mark goal and start
    grid[start.y][start.x].isStart = true;
    grid[goal.y][goal.x].isGoal = true;

    // Algorithm Loop
    // Force 1st visit to be added to stack so we loop
    stack.push(current);

    while (stack.length > 0) {
        const neighbors = getUnvisitedNeighbors(grid, current);

        if (neighbors.length > 0) {
            const idx = Math.floor(random() * neighbors.length);
            const { dir, cell: next } = neighbors[idx];
            removeWall(current, next, dir);
            next.visited = true;
            stack.push(current);
            current = next;
        } else {
            current = stack.pop()!;
        }
    }

    // If goal was not reached (impossible in spanning tree but good to ensure connectivity if we added loops later)
    // But recursive backtracker guarantees a path between any two points.

    return { width, height, grid, start, goal };
}
