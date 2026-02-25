import { useState, useEffect, useCallback } from 'react'
import { Toaster, toast } from 'sonner'
import { Sparkles, Key, Zap, Info } from 'lucide-react'
import { useSmartProcessor } from './hooks/useSmartProcessor'
import { ApiKeyModal } from './components/ApiKeyModal'
import { VariableImagesUploader } from './components/VariableImagesUploader'
import { ProcessingPanel } from './components/ProcessingPanel'
import { ResultsGallery } from './components/ResultsGallery'
import { DebugPanel } from './components/DebugPanel'
import { geminiService } from './services/geminiService'

function App() {
  const [apiKey, setApiKey] = useState('')
  const [showApiKeyModal, setShowApiKeyModal] = useState(false)
  const [showDebug, setShowDebug] = useState(false)

  const {
    items,
    isProcessing,
    currentStage,
    progress,
    addGarments,
    removeGarment,
    clearAll,
    analyzeGarments,
    processAll,
    cancel,
  } = useSmartProcessor()

  // Load API key from localStorage
  useEffect(() => {
    const savedKey = localStorage.getItem('diva_api_key')
    if (savedKey) {
      setApiKey(savedKey)
      geminiService.setApiKey(savedKey)
    } else {
      setShowApiKeyModal(true)
    }

    // Check debug parameter
    const params = new URLSearchParams(window.location.search)
    if (params.get('debug') === 'nanobanana') {
      setShowDebug(true)
    }
  }, [])

  const handleSaveApiKey = useCallback((key: string) => {
    setApiKey(key)
    localStorage.setItem('diva_api_key', key)
    geminiService.setApiKey(key)
    toast.success('API key guardada')
  }, [])

  const handleAnalyze = useCallback(async () => {
    if (!apiKey) {
      setShowApiKeyModal(true)
      return
    }

    try {
      await analyzeGarments(apiKey)
      toast.success('Análisis de poses completado')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error en análisis')
    }
  }, [apiKey, analyzeGarments])

  const handleProcess = useCallback(async () => {
    if (!apiKey) {
      setShowApiKeyModal(true)
      return
    }

    try {
      await processAll(apiKey)
      toast.success('Procesamiento completado')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error en procesamiento')
    }
  }, [apiKey, processAll])

  const hasItems = items.length > 0
  const hasAnalyzedItems = items.some((item) => item.detectedPose)

  return (
    <div className="min-h-screen bg-background">
      <Toaster 
        position="top-right" 
        theme="dark"
        toastOptions={{
          style: {
            background: '#1e1e1e',
            border: '1px solid #e91e63',
            color: '#fff',
          },
        }}
      />

      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold">DIVA Smart Try-On</h1>
              <p className="text-xs text-muted-foreground">
                Análisis inteligente de poses • Gemini 3 Pro
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowApiKeyModal(true)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                apiKey 
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                  : 'bg-primary/20 text-primary border border-primary/30'
              }`}
            >
              <Key className="w-4 h-4" />
              {apiKey ? 'API Key OK' : 'Configurar API'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Upload & Processing */}
          <div className="lg:col-span-2 space-y-6">
            {/* Info Card */}
            <div className="card-glow p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Info className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold mb-2">¿Cómo funciona?</h2>
                  <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                    <li>Subí las fotos de tus prendas (cualquier ángulo)</li>
                    <li>La IA analiza automáticamente la pose de cada prenda</li>
                    <li>Selecciona el modelo base que mejor coincide</li>
                    <li>Procesá y descargá los resultados profesionales</li>
                  </ol>
                </div>
              </div>
            </div>

            {/* Uploader */}
            <div className="card-glow p-6">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                Cargar Prendas
              </h2>
              <VariableImagesUploader
                items={items}
                onAddGarments={addGarments}
                onRemoveGarment={removeGarment}
              />
            </div>

            {/* Processing Panel */}
            {hasItems && (
              <ProcessingPanel
                isProcessing={isProcessing}
                currentStage={currentStage}
                progress={progress}
                costPerImage={geminiService.getCostPerImage()}
                onAnalyze={handleAnalyze}
                onProcess={handleProcess}
                onCancel={cancel}
                onClear={clearAll}
                hasItems={hasItems}
                hasAnalyzedItems={hasAnalyzedItems}
              />
            )}
          </div>

          {/* Right Column - Results */}
          <div className="lg:col-span-1">
            <div className="card-glow p-6 sticky top-4">
              <h2 className="font-semibold mb-4">Resultados</h2>
              <ResultsGallery items={items} />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>
            DIVA Smart Try-On • Powered by{' '}
            <span className="text-primary">Gemini 3 Pro</span>
          </p>
          <p className="mt-1 text-xs">
            Costo: ${geminiService.getCostPerImage()} USD por imagen generada
          </p>
        </div>
      </footer>

      {/* Modals */}
      <ApiKeyModal
        isOpen={showApiKeyModal}
        onClose={() => setShowApiKeyModal(false)}
        onSave={handleSaveApiKey}
        currentKey={apiKey}
      />

      <DebugPanel
        isOpen={showDebug}
        onClose={() => setShowDebug(false)}
      />
    </div>
  )
}

export default App
