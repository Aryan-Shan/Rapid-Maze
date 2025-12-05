export type Direction = 'N' | 'E' | 'S' | 'W';

export interface Position {
    x: number;
    y: number;
}

export interface Cell {
    x: number;
    y: number;
    walls: {
        top: boolean;
        right: boolean;
        bottom: boolean;
        left: boolean;
    };
    visited: boolean;
    isGoal?: boolean;
    isStart?: boolean;
}

export interface MazeData {
    width: number;
    height: number;
    grid: Cell[][];
    start: Position;
    goal: Position;
}

export interface RobotState {
    x: number;
    y: number;
    direction: Direction;
}
