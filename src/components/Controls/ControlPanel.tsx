import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { runUserCode } from '../../core/py_bridge';
import { RobotLogic } from '../../core/robot';

export function ControlPanel() {
    const {
        code, maze, robot,
        updateRobotPosition, setIsRunning, setGameStatus,
        addLog, clearLogs, logs,
        generateNewMaze, resetRobot, isRunning
    } = useGameStore();

    const [simSpeed, setSimSpeed] = useState(100); // ms per step

    const handleRun = async () => {
        if (!maze) return;
        setIsRunning(true);
        setGameStatus('running');
        clearLogs();

        // Reset robot to start before running? Yes usually.
        // But we need to use the stored robot state as start?
        // Actually, usually we reset to start position of maze.
        const startRobot = { x: maze.start.x, y: maze.start.y, direction: 'N' } as const;
        updateRobotPosition(startRobot.x, startRobot.y, startRobot.direction);

        addLog("Running code...");

        const result = await runUserCode(code, maze, { ...startRobot, direction: 'N' });
        // direction cast is needed if type mismatch, but 'N' is generic string in my type def? 
        // RobotState.direction is specific union.

        if (result.error) {
            addLog("Error: " + result.error);
            setIsRunning(false);
            setGameStatus('failed');
            return;
        }

        addLog(`Execution finished. Steps: ${result.metrics.steps}, Time: ${result.metrics.timeMs.toFixed(2)}ms`);
        addLog("Animating...");

        // Animation Loop
        let frameIndex = 0;
        const animate = () => {
            if (frameIndex >= result.frames.length) {
                setIsRunning(false);
                setGameStatus(result.success ? 'completed' : 'idle');
                if (result.success) addLog("GOAL REACHED! 🏆");
                else addLog("Stopped.");
                return;
            }

            const frame = result.frames[frameIndex];
            updateRobotPosition(frame.x, frame.y, frame.direction);
            frameIndex++;
            setTimeout(animate, simSpeed);
        };

        animate();
    };

    const handleReset = () => {
        resetRobot();
        clearLogs();
    };

    const handleNewMaze = () => {
        generateNewMaze(16, 16);
    };

    // Calculate Current Sensors
    // We can instantiate a temporary logic helper
    let sensors = { front: 0, left: 0, right: 0 };
    if (maze) {
        const logic = new RobotLogic(maze, robot);
        sensors.front = logic.getDistance(0);
        sensors.left = logic.getDistance(-90);
        sensors.right = logic.getDistance(90);
    }

    return (
        <div style={{ padding: '16px', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box' }}>
            <h3 style={{ margin: '0 0 16px 0', color: 'var(--accent-cyan)' }}>CONTROLS</h3>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <button
                    onClick={handleRun}
                    disabled={isRunning}
                    style={{
                        flex: 1,
                        background: isRunning ? '#555' : 'var(--accent-cyan)',
                        color: '#000',
                        border: 'none',
                        padding: '10px',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                        cursor: isRunning ? 'not-allowed' : 'pointer',
                        opacity: isRunning ? 0.7 : 1
                    }}>
                    {isRunning ? 'RUNNING...' : 'RUN CODE'}
                </button>
                <button onClick={handleReset} disabled={isRunning} style={{ background: '#444', color: '#fff', border: 'none', borderRadius: '4px', padding: '10px', cursor: 'pointer' }}>
                    ↺
                </button>
            </div>

            <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '0.8rem', color: '#888' }}>SPEED: {simSpeed}ms</label>
                <input
                    type="range" min="10" max="500" step="10"
                    value={simSpeed}
                    onChange={(e) => setSimSpeed(Number(e.target.value))}
                    style={{ width: '100%' }}
                />
            </div>

            <div style={{ marginBottom: '16px' }}>
                <button onClick={handleNewMaze} style={{ width: '100%', background: 'transparent', border: '1px solid #444', color: '#aaa', padding: '8px', borderRadius: '4px', cursor: 'pointer' }}>
                    Generate New Maze
                </button>
            </div>

            <div style={{ padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px', marginBottom: '16px' }}>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '0.9rem' }}>SENSORS</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem' }}>
                    <div>Front: <span style={{ color: 'var(--accent-cyan)' }}>{sensors.front}</span></div>
                    <div>Left: <span style={{ color: 'var(--accent-cyan)' }}>{sensors.left}</span></div>
                    <div>Right: <span style={{ color: 'var(--accent-cyan)' }}>{sensors.right}</span></div>
                </div>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '0' }}>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '0.9rem' }}>LOGS</h4>
                <div style={{
                    flex: 1,
                    background: '#000',
                    borderRadius: '4px',
                    padding: '8px',
                    overflowY: 'auto',
                    fontFamily: 'monospace',
                    fontSize: '0.8rem',
                    border: '1px solid #333'
                }}>
                    {logs.map((log, i) => (
                        <div key={i} style={{ marginBottom: '4px', color: log.startsWith('Error') ? '#ff5555' : '#ccc' }}>{log}</div>
                    ))}
                    {logs.length === 0 && <span style={{ color: '#444' }}>No logs...</span>}
                </div>
            </div>
        </div>
    );
}
