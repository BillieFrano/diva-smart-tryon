export interface GarmentItem {
  id: string
  file: File
  preview: string
  status: 'pending' | 'analyzing' | 'processing' | 'completed' | 'error'
  detectedPose?: PoseType
  selectedModelPose?: string
  result?: string
  error?: string
  cost?: number
}

export type PoseType = 
  | 'frontal' 
  | 'medio_perfil' 
  | 'espalda' 
  | 'detalle_pantalon'
  | 'detalle_superior'
  | 'no_claro'

export interface PoseAnalysis {
  pose: PoseType
  confidence: number
  description: string
  recommendedModel: string
}

export interface ModelPose {
  id: string
  name: string
  type: PoseType
  imageUrl: string
  description: string
}

export interface ProcessingOptions {
  garmentImage: File
  modelPoseImage: File
  prompt: string
  apiKey: string
}

export interface SmartAnalysisResult {
  success: boolean
  pose?: PoseType
  confidence?: number
  recommendedModel?: string
  error?: string
}

export interface BatchProgress {
  total: number
  analyzed: number
  processing: number
  completed: number
  failed: number
  totalCost: number
}

export type ProcessingStage = 
  | 'idle'
  | 'analyzing'
  | 'matching'
  | 'generating'
  | 'completed'
  | 'error'
