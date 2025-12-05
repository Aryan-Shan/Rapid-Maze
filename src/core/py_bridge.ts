import { RobotLogic } from './robot';
import type { MazeData, RobotState } from './types';

// Declare global Pyodide types
declare global {
    interface Window {
        loadPyodide: (config: { indexURL: string }) => Promise<any>;
    }
}

let pyodideInstance: any = null;

// Load Pyodide Script
async function loadPyodideScript(): Promise<void> {
    if ((window as any).loadPyodide) return;

    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load Pyodide'));
        document.body.appendChild(script);
    });
}

export async function initPyodide() {
    if (pyodideInstance) return pyodideInstance;

    await loadPyodideScript();
    pyodideInstance = await window.loadPyodide({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/'
    });
    return pyodideInstance;
}

export interface ExecutionResult {
    frames: RobotState[];
    logs: string[];
    error?: string;
    success: boolean;
    metrics: {
        steps: number;
        timeMs: number;
    };
}

export async function runUserCode(code: string, maze: MazeData, initialRobot: RobotState): Promise<ExecutionResult> {
    const pyodide = await initPyodide();
    const logs: string[] = [];
    const frames: RobotState[] = [initialRobot];

    // Create a simulation instance
    const simulation = new RobotLogic(maze, initialRobot);
    let stepCount = 0;
    const MAX_STEPS = 5000;
    let goalReached = false;
    let error: string | undefined;

    // Define JS callbacks to be called from Python
    const robotAPI = {
        move_forward: () => {
            if (stepCount >= MAX_STEPS) throw new Error('Execution Timed Out: Max steps limit (5000) reached. Check for infinite loops.');
            const moved = simulation.moveForward();
            if (moved) {
                stepCount++;
                frames.push(simulation.getState());
            }
            return moved;
        },
        turn_left: () => {
            if (stepCount >= MAX_STEPS) throw new Error('Execution Timed Out: Max steps limit (5000) reached. Check for infinite loops.');
            simulation.turnLeft();
            stepCount++;
            frames.push(simulation.getState());
        },
        turn_right: () => {
            if (stepCount >= MAX_STEPS) throw new Error('Execution Timed Out: Max steps limit (5000) reached. Check for infinite loops.');
            simulation.turnRight();
            stepCount++;
            frames.push(simulation.getState());
        },
        get_front_distance: () => simulation.getDistance(0),
        get_left_distance: () => simulation.getDistance(-90),
        get_right_distance: () => simulation.getDistance(90),
        is_goal_reached: () => {
            // MazeData has 'goal' position
            const { x, y } = simulation.getState();
            const reached = x === maze.goal.x && y === maze.goal.y;
            if (reached) goalReached = true;
            return reached;
        },
        log: (msg: string) => logs.push(String(msg))
    };

    // Expose robotAPI to global scope or pass it
    // Pyodide can register JS objects
    pyodide.registerJsModule('robot_bridge', robotAPI);

    // Python wrapper code
    const pythonWrapper = `
import sys

# CRITICAL: Clear existing modules to force reload of the fresh robotAPI JS object
# If we don't do this, Python keeps the OLD robotAPI from the previous run!
if 'robot_bridge' in sys.modules:
    del sys.modules['robot_bridge']
if 'robot' in sys.modules:
    del sys.modules['robot']

import robot_bridge

# Mock stdout
class Logger:
    def write(self, message):
        if message.strip():
            robot_bridge.log(message)
    def flush(self):
        pass

sys.stdout = Logger()

# Create Robot class that proxies to JS
class Robot:
    def move_forward(self):
        return robot_bridge.move_forward()
    def turn_left(self):
        robot_bridge.turn_left()
    def turn_right(self):
        robot_bridge.turn_right()
    def get_front_distance(self):
        return robot_bridge.get_front_distance()
    def get_left_distance(self):
        return robot_bridge.get_left_distance()
    def get_right_distance(self):
        return robot_bridge.get_right_distance()
    def is_goal_reached(self):
        return robot_bridge.is_goal_reached()

# Create 'robot.py' for user imports
with open("robot.py", "w") as f:
    f.write("""
import robot_bridge
class Robot:
    def move_forward(self):
        return robot_bridge.move_forward()
    def turn_left(self):
        robot_bridge.turn_left()
    def turn_right(self):
        robot_bridge.turn_right()
    def get_front_distance(self):
        return robot_bridge.get_front_distance()
    def get_left_distance(self):
        return robot_bridge.get_left_distance()
    def get_right_distance(self):
        return robot_bridge.get_right_distance()
    def is_goal_reached(self):
        return robot_bridge.is_goal_reached()
""")

# Now run user code
`;

    const startTime = performance.now();
    try {
        await pyodide.runPythonAsync(pythonWrapper + '\n' + code);
    } catch (e: any) {
        // Check if it's our max steps error
        const msg = e.toString();
        if (msg.includes('Execution Timed Out')) {
            error = 'Execution Timed Out: Max steps limit (5000) reached.';
        } else {
            // Clean up Pyodide stack trace noise if possible, to show the actual Python error
            error = msg;
        }
        logs.push("Status: " + (error || "Unknown Error"));
    }
    const endTime = performance.now();

    return {
        frames,
        logs,
        error,
        success: goalReached,
        metrics: {
            steps: stepCount,
            timeMs: endTime - startTime
        }
    };
}
