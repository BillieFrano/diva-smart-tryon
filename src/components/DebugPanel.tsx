import { useState } from 'react'
import { X, Bug, Terminal, Trash2 } from 'lucide-react'

interface DebugPanelProps {
  isOpen: boolean
  onClose: () => void
}

export function DebugPanel({ isOpen, onClose }: DebugPanelProps) {
  const [logs, setLogs] = useState<string[]>([])

  // Capture console logs
  if (typeof window !== 'undefined') {
    const originalLog = console.log
    const originalError = console.error

    console.log = (...args) => {
      originalLog(...args)
      setLogs((prev) => [...prev.slice(-49), `[LOG] ${args.join(' ')}`])
    }

    console.error = (...args) => {
      originalError(...args)
      setLogs((prev) => [...prev.slice(-49), `[ERROR] ${args.join(' ')}`])
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl h-[80vh] card-glow flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Bug className="w-5 h-5 text-primary" />
            <h2 className="font-semibold">Debug Panel</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLogs([])}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              title="Limpiar logs"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Logs */}
        <div className="flex-1 overflow-auto p-4 font-mono text-sm">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Terminal className="w-8 h-8 mb-2 opacity-30" />
              <p>No hay logs todavía</p>
            </div>
          ) : (
            <div className="space-y-1">
              {logs.map((log, index) => (
                <div
                  key={index}
                  className={`py-1 px-2 rounded ${
                    log.startsWith('[ERROR]')
                      ? 'bg-red-500/10 text-red-400'
                      : 'text-muted-foreground'
                  }`}
                >
                  <span className="text-xs opacity-50 mr-2">
                    {new Date().toLocaleTimeString()}
                  </span>
                  {log}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border text-xs text-muted-foreground">
          Modelo: gemini-3-pro-image-preview | Costo: $0.134/img
        </div>
      </div>
    </div>
  )
}
