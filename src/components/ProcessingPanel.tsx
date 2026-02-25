import { Play, Pause, RotateCcw, Zap, DollarSign, Scan } from 'lucide-react'
import type { BatchProgress } from '../types'

interface ProcessingPanelProps {
  isProcessing: boolean
  currentStage: 'idle' | 'analyzing' | 'processing'
  progress: BatchProgress
  costPerImage: number
  onAnalyze: () => void
  onProcess: () => void
  onCancel: () => void
  onClear: () => void
  hasItems: boolean
  hasAnalyzedItems: boolean
}

export function ProcessingPanel({
  isProcessing,
  currentStage,
  progress,
  costPerImage,
  onAnalyze,
  onProcess,
  onCancel,
  onClear,
  hasItems,
  hasAnalyzedItems,
}: ProcessingPanelProps) {
  const estimatedCost = progress.total * costPerImage

  return (
    <div className="card-glow p-6 space-y-6">
      {/* Cost Estimation */}
      <div className="flex items-center justify-between p-4 bg-primary/10 rounded-lg border border-primary/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Costo Estimado</p>
            <p className="text-2xl font-bold text-primary">
              ${estimatedCost.toFixed(2)} USD
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">{progress.total} prendas</p>
          <p className="text-xs text-primary">${costPerImage}/imagen</p>
        </div>
      </div>

      {/* Progress Bars */}
      {progress.total > 0 && (
        <div className="space-y-3">
          {/* Analysis Progress */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">Análisis de poses</span>
              <span>{progress.analyzed} / {progress.total}</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-yellow-500 transition-all duration-300"
                style={{
                  width: `${(progress.analyzed / progress.total) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Processing Progress */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">Procesamiento</span>
              <span>{progress.completed} / {progress.total}</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{
                  width: `${(progress.completed / progress.total) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Summary */}
          <div className="flex gap-4 text-sm pt-2">
            <span className="text-green-400">{progress.completed} completados</span>
            <span className="text-red-400">{progress.failed} errores</span>
            {progress.totalCost > 0 && (
              <span className="text-primary ml-auto">
                Costo: ${progress.totalCost.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        {!isProcessing ? (
          <>
            <button
              onClick={onAnalyze}
              disabled={!hasItems || currentStage === 'analyzing'}
              className="btn-secondary flex items-center justify-center gap-2"
            >
              <Scan className="w-4 h-4" />
              {currentStage === 'analyzing' ? 'Analizando...' : 'Analizar Poses'}
            </button>

            <button
              onClick={onProcess}
              disabled={!hasAnalyzedItems || isProcessing}
              className="btn-primary flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4" />
              Procesar Todo
            </button>
          </>
        ) : (
          <>
            <button
              onClick={onCancel}
              className="btn-secondary flex items-center justify-center gap-2"
            >
              <Pause className="w-4 h-4" />
              Cancelar
            </button>

            <button
              disabled
              className="btn-primary flex items-center justify-center gap-2 opacity-50"
            >
              <Play className="w-4 h-4" />
              Procesando...
            </button>
          </>
        )}
      </div>

      {/* Clear Button */}
      {hasItems && !isProcessing && (
        <button
          onClick={onClear}
          className="w-full btn-secondary flex items-center justify-center gap-2 text-sm"
        >
          <RotateCcw className="w-4 h-4" />
          Limpiar Todo
        </button>
      )}

      {/* Current Stage Indicator */}
      {isProcessing && (
        <div className="flex items-center justify-center gap-2 text-primary animate-pulse">
          <div className="w-2 h-2 rounded-full bg-primary animate-bounce" />
          <span className="text-sm">
            {currentStage === 'analyzing' && 'Analizando poses con Gemini 3...'}
            {currentStage === 'processing' && 'Generando imágenes con modelo seleccionado...'}
          </span>
        </div>
      )}
    </div>
  )
}
