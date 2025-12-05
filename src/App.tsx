import { CodeEditor } from './components/Editor/CodeEditor';
import { MazeRenderer } from './components/Maze/MazeRenderer';
import { ControlPanel } from './components/Controls/ControlPanel';

function App() {
  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      {/* Left Panel: Editor */}
      <div style={{ flex: '1', minWidth: '400px', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
        <CodeEditor />
      </div>

      {/* Center Panel: Maze */}
      <div style={{ flex: '2', display: 'flex', flexDirection: 'column', position: 'relative' }}>
        <div style={{
          position: 'absolute', top: 10, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.5)', padding: '5px 15px', borderRadius: '15px', backdropFilter: 'blur(5px)',
          border: '1px solid var(--border-color)'
        }}>
          RAPID MAZES
        </div>
        <MazeRenderer />
      </div>

      {/* Right Panel: Controls */}
      <div style={{ flex: '0 0 300px', background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border-color)' }}>
        <ControlPanel />
      </div>
    </div>
  );
}

export default App;
