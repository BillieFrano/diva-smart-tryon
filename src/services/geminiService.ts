import type { ProcessingOptions } from '../types'

export interface ProcessResult {
  success: boolean
  imageUrl?: string
  error?: string
  processingTime?: number
  cost?: number
}

export class GeminiService {
  private apiKey: string
  private baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models'
  private modelName = 'gemini-3-pro-image-preview'
  private costPerImage = 0.134

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  setApiKey(apiKey: string) {
    this.apiKey = apiKey
  }

  getCostPerImage(): number {
    return this.costPerImage
  }

  private async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1]
        resolve(base64)
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  async generateImage(options: ProcessingOptions): Promise<ProcessResult> {
    const startTime = Date.now()

    try {
      if (!this.apiKey) {
        throw new Error('API key no configurada')
      }

      const garmentBase64 = await this.fileToBase64(options.garmentImage)
      const modelBase64 = await this.fileToBase64(options.modelPoseImage)

      const requestBody = {
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: options.prompt,
              },
              {
                inline_data: {
                  mime_type: options.modelPoseImage.type,
                  data: modelBase64,
                },
              },
              {
                inline_data: {
                  mime_type: options.garmentImage.type,
                  data: garmentBase64,
                },
              },
            ],
          },
        ],
        generation_config: {
          temperature: 0.3,
          top_p: 0.9,
          top_k: 40,
          max_output_tokens: 8192,
        },
        thinking_config: {
          thinking_level: 'medium',
        },
        media_resolution: 'high',
      }

      const response = await fetch(
        `${this.baseUrl}/${this.modelName}:generateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(
          errorData.error?.message || `Error ${response.status}: ${response.statusText}`
        )
      }

      const data = await response.json()
      const generatedImage = this.extractImageFromResponse(data)

      if (!generatedImage) {
        throw new Error('No se pudo generar la imagen')
      }

      return {
        success: true,
        imageUrl: generatedImage,
        processingTime: Date.now() - startTime,
        cost: this.costPerImage,
      }
    } catch (error) {
      console.error('Error en Gemini:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido',
        processingTime: Date.now() - startTime,
      }
    }
  }

  private extractImageFromResponse(data: any): string | null {
    try {
      const candidates = data.candidates || []
      if (candidates.length === 0) return null

      const content = candidates[0].content
      if (!content || !content.parts) return null

      for (const part of content.parts) {
        if (part.inline_data) {
          const { mime_type, data: imageData } = part.inline_data
          return `data:${mime_type};base64,${imageData}`
        }
      }

      return null
    } catch {
      return null
    }
  }

  async validateApiKey(): Promise<boolean> {
    try {
      if (!this.apiKey) return false

      const response = await fetch(
        `${this.baseUrl}/${this.modelName}?key=${this.apiKey}`,
        {
          method: 'GET',
        }
      )

      return response.ok
    } catch {
      return false
    }
  }
}

export const geminiService = new GeminiService('')
