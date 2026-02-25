import { useState, useCallback, useRef } from 'react'
import { geminiService } from '../services/geminiService'
import { smartAnalysisService } from '../services/smartAnalysisService'
import type { GarmentItem, BatchProgress } from '../types'

export function useSmartProcessor() {
  const [items, setItems] = useState<GarmentItem[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentStage, setCurrentStage] = useState<'idle' | 'analyzing' | 'processing'>('idle')
  const [progress, setProgress] = useState<BatchProgress>({
    total: 0,
    analyzed: 0,
    processing: 0,
    completed: 0,
    failed: 0,
    totalCost: 0,
  })

  const abortControllerRef = useRef<AbortController | null>(null)

  const addGarments = useCallback((files: File[]) => {
    const newItems: GarmentItem[] = files.map((file, index) => ({
      id: `garment-${Date.now()}-${index}`,
      file,
      preview: URL.createObjectURL(file),
      status: 'pending',
    }))

    setItems((prev) => [...prev, ...newItems])
    setProgress((prev) => ({
      ...prev,
      total: prev.total + newItems.length,
    }))

    return newItems
  }, [])

  const removeGarment = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
    setProgress((prev) => ({
      ...prev,
      total: Math.max(0, prev.total - 1),
    }))
  }, [])

  const clearAll = useCallback(() => {
    setItems([])
    setProgress({
      total: 0,
      analyzed: 0,
      processing: 0,
      completed: 0,
      failed: 0,
      totalCost: 0,
    })
    setCurrentStage('idle')
  }, [])

  const analyzeGarments = useCallback(async (apiKey: string) => {
    if (!apiKey) {
      throw new Error('API key requerida')
    }

    smartAnalysisService.setApiKey(apiKey)
    setCurrentStage('analyzing')

    const pendingItems = items.filter((item) => item.status === 'pending')

    for (const item of pendingItems) {
      if (abortControllerRef.current?.signal.aborted) {
        break
      }

      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, status: 'analyzing' } : i
        )
      )

      try {
        const result = await smartAnalysisService.analyzePose(item.file)

        if (result.success && result.pose) {
          const modelInfo = smartAnalysisService.getModelForPose(result.pose)

          setItems((prev) =>
            prev.map((i) =>
              i.id === item.id
                ? {
                    ...i,
                    status: 'pending',
                    detectedPose: result.pose,
                    selectedModelPose: modelInfo.image,
                  }
                : i
            )
          )

          setProgress((prev) => ({
            ...prev,
            analyzed: prev.analyzed + 1,
          }))
        } else {
          throw new Error(result.error || 'Error en análisis')
        }
      } catch (error) {
        setItems((prev) =>
          prev.map((i) =>
            i.id === item.id
              ? {
                  ...i,
                  status: 'error',
                  error: error instanceof Error ? error.message : 'Error',
                }
              : i
          )
        )

        setProgress((prev) => ({
          ...prev,
          failed: prev.failed + 1,
        }))
      }
    }

    setCurrentStage('idle')
  }, [items])

  const processAll = useCallback(async (apiKey: string) => {
    if (!apiKey) {
      throw new Error('API key requerida')
    }

    geminiService.setApiKey(apiKey)
    smartAnalysisService.setApiKey(apiKey)

    setIsProcessing(true)
    setCurrentStage('processing')
    abortControllerRef.current = new AbortController()

    const readyItems = items.filter(
      (item) => item.status === 'pending' && item.detectedPose && item.selectedModelPose
    )

    for (const item of readyItems) {
      if (abortControllerRef.current.signal.aborted) {
        break
      }

      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, status: 'processing' } : i
        )
      )

      setProgress((prev) => ({
        ...prev,
        processing: prev.processing + 1,
      }))

      try {
        // Fetch the model image
        const modelResponse = await fetch(item.selectedModelPose!)
        if (!modelResponse.ok) {
          throw new Error('No se pudo cargar la imagen del modelo')
        }
        const modelBlob = await modelResponse.blob()
        const modelFile = new File([modelBlob], 'model.jpg', { type: 'image/jpeg' })

        const prompt = `Professional fashion photography. Model wearing the exact garment shown in the reference image.

CRITICAL REQUIREMENTS:
- Place the garment EXACTLY as shown in the reference on the model
- Maintain the exact same style, fit, and appearance of the garment
- Professional studio lighting, high-end fashion editorial quality
- Photorealistic result, 8K quality
- The garment must look identical to the reference`

        const result = await geminiService.generateImage({
          garmentImage: item.file,
          modelPoseImage: modelFile,
          prompt,
          apiKey,
        })

        if (result.success && result.imageUrl) {
          setItems((prev) =>
            prev.map((i) =>
              i.id === item.id
                ? {
                    ...i,
                    status: 'completed',
                    result: result.imageUrl,
                    cost: result.cost,
                  }
                : i
            )
          )

          setProgress((prev) => ({
            ...prev,
            completed: prev.completed + 1,
            totalCost: prev.totalCost + (result.cost || 0),
          }))
        } else {
          throw new Error(result.error || 'Error en generación')
        }
      } catch (error) {
        setItems((prev) =>
          prev.map((i) =>
            i.id === item.id
              ? {
                  ...i,
                  status: 'error',
                  error: error instanceof Error ? error.message : 'Error',
                }
              : i
          )
        )

        setProgress((prev) => ({
          ...prev,
          failed: prev.failed + 1,
        }))
      }

      // Delay between requests
      await new Promise((resolve) => setTimeout(resolve, 1500))
    }

    setIsProcessing(false)
    setCurrentStage('idle')
  }, [items])

  const cancel = useCallback(() => {
    abortControllerRef.current?.abort()
    setIsProcessing(false)
    setCurrentStage('idle')
  }, [])

  const retryItem = useCallback(async (id: string, _apiKey: string) => {
    const item = items.find((i) => i.id === id)
    if (!item) return

    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: 'pending', error: undefined } : i))
    )

    // Re-analyze and process single item
    // (simplified for now)
  }, [items])

  return {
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
    retryItem,
  }
}
