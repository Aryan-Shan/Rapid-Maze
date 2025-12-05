import { useEffect, useRef } from 'react';
import { useGameStore } from '../../store/useGameStore';
import type { RobotState } from '../../core/types';

export function MazeRenderer() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const maze = useGameStore((state) => state.maze);
    const robot = useGameStore((state) => state.robot);
    const generateNewMaze = useGameStore((state) => state.generateNewMaze);

    // Initial maze generation
    useEffect(() => {
        if (!maze) {
            generateNewMaze(16, 16);
        }
    }, [maze, generateNewMaze]);

    // Drawing Logic
    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container || !maze) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Resize canvas to fit container
        const { clientWidth, clientHeight } = container;

        // Calculate cell size to best fit
        const cellWidth = Math.floor((clientWidth - 20) / maze.width);
        const cellHeight = Math.floor((clientHeight - 20) / maze.height);
        const cellSize = Math.min(cellWidth, cellHeight);

        // Set canvas actual size
        const totalWidth = maze.width * cellSize;
        const totalHeight = maze.height * cellSize;

        canvas.width = totalWidth;
        canvas.height = totalHeight;

        // Clear
        ctx.fillStyle = '#1e1e1e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw Maze
        ctx.strokeStyle = '#333333'; // Grid line color
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';

        maze.grid.forEach(row => {
            row.forEach(cell => {
                const x = cell.x * cellSize;
                const y = cell.y * cellSize;

                // Draw Walls
                ctx.beginPath();
                if (cell.walls.top) {
                    ctx.moveTo(x, y);
                    ctx.lineTo(x + cellSize, y);
                }
                if (cell.walls.right) {
                    ctx.moveTo(x + cellSize, y);
                    ctx.lineTo(x + cellSize, y + cellSize);
                }
                if (cell.walls.bottom) {
                    ctx.moveTo(x, y + cellSize);
                    ctx.lineTo(x + cellSize, y + cellSize);
                }
                if (cell.walls.left) {
                    ctx.moveTo(x, y);
                    ctx.lineTo(x, y + cellSize);
                }
                ctx.stroke();

                // Draw Goal
                if (cell.isGoal) {
                    ctx.fillStyle = 'rgba(0, 255, 0, 0.2)';
                    ctx.fillRect(x + 5, y + 5, cellSize - 10, cellSize - 10);
                }
            });
        });

        // Draw Robot
        drawRobot(ctx, robot, cellSize);

    }, [maze, robot]); // Redraw when maze or robot changes

    function drawRobot(ctx: CanvasRenderingContext2D, robot: RobotState, cellSize: number) {
        const cx = robot.x * cellSize + cellSize / 2;
        const cy = robot.y * cellSize + cellSize / 2;
        const size = cellSize * 0.4; // Robot half-size

        ctx.save();
        ctx.translate(cx, cy);

        // Rotate based on direction
        let angle = 0;
        if (robot.direction === 'E') angle = Math.PI / 2; // Default drawing is usually UP? No, let's draw facing UP and rotate.
        // Standard: 0 is Right.
        // Let's assume drawing points UP (North).
        if (robot.direction === 'N') angle = 0;
        if (robot.direction === 'E') angle = Math.PI / 2;
        if (robot.direction === 'S') angle = Math.PI;
        if (robot.direction === 'W') angle = -Math.PI / 2;

        ctx.rotate(angle);

        // Draw Triangle
        ctx.fillStyle = '#00BCD4';
        ctx.beginPath();
        ctx.moveTo(0, -size); // Nose
        ctx.lineTo(size, size); // Bottom Right
        ctx.lineTo(0, size * 0.7); // Indent
        ctx.lineTo(-size, size); // Bottom Left
        ctx.closePath();
        ctx.fill();

        // Glow
        ctx.shadowColor = '#00BCD4';
        ctx.shadowBlur = 10;
        ctx.fill();

        ctx.restore();
    }

    return (
        <div ref={containerRef} style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <canvas ref={canvasRef} />
        </div>
    );
}
