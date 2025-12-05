import { create } from 'zustand';
import type { MazeData, RobotState } from '../core/types';
import { generateMaze } from '../core/maze_gen';

interface GameState {
    maze: MazeData | null;
    robot: RobotState;
    isRunning: boolean;
    gameStatus: 'idle' | 'running' | 'paused' | 'completed' | 'failed';
    code: string;
    logs: string[];

    // Actions
    setCode: (code: string) => void;
    addLog: (log: string) => void;
    clearLogs: () => void;
    generateNewMaze: (width: number, height: number, seed?: number) => void;
    resetRobot: () => void;
    updateRobotPosition: (x: number, y: number, direction?: RobotState['direction']) => void;
    setIsRunning: (isRunning: boolean) => void;
    setGameStatus: (status: GameState['gameStatus']) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
    maze: null,
    robot: { x: 0, y: 0, direction: 'E' }, // Default
    isRunning: false,
    gameStatus: 'idle',
    code: `# Write your robot code here
from robot import Robot

robot = Robot()

# Right-Hand Rule Algorithm
while not robot.is_goal_reached():
    if robot.get_right_distance() > 0:
        robot.turn_right()
        robot.move_forward()
    elif robot.get_front_distance() > 0:
        robot.move_forward()
    else:
        robot.turn_left()
`,
    logs: [],

    setCode: (code) => set({ code }),
    addLog: (log) => set((state) => ({ logs: [...state.logs, log] })),
    clearLogs: () => set({ logs: [] }),

    generateNewMaze: (width, height, seed) => {
        const maze = generateMaze(width, height, seed);
        set({
            maze,
            robot: { x: maze.start.x, y: maze.start.y, direction: 'N' }, // Start facing North
            gameStatus: 'idle',
            isRunning: false,
            logs: []
        });
    },

    resetRobot: () => {
        const { maze } = get();
        if (maze) {
            set({
                robot: { x: maze.start.x, y: maze.start.y, direction: 'N' },
                gameStatus: 'idle',
                isRunning: false,
                logs: []
            });
        }
    },

    updateRobotPosition: (x, y, direction) => {
        set((state) => ({
            robot: {
                x,
                y,
                direction: direction ?? state.robot.direction
            }
        }));
    },

    setIsRunning: (isRunning) => set({ isRunning }),
    setGameStatus: (status) => set({ gameStatus: status }),
}));
