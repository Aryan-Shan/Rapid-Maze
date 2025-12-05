import Editor, { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import { useGameStore } from '../../store/useGameStore';

// Configure loader to use the locally installed monaco instance
// This prevents loading the AMD loader script which conflicts with Vite
loader.config({ monaco });

export function CodeEditor() {
    const code = useGameStore((state) => state.code);
    const setCode = useGameStore((state) => state.setCode);

    return (
        <div style={{ height: '100%', width: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '8px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>PYTHON CODE</span>
            </div>
            <div style={{ flex: 1 }}>
                <Editor
                    height="100%"
                    defaultLanguage="python"
                    value={code}
                    onChange={(value) => setCode(value || '')}
                    theme="vs-dark"
                    options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                    }}
                />
            </div>
        </div>
    );
}
