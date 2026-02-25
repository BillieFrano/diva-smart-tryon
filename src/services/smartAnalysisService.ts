import type { SmartAnalysisResult, PoseType } from '../types'

const MODEL_POSES: Record<PoseType, { name: string; image: string; description: string }> = {
  frontal: {
    name: 'Frontal',
    image: '/modelos/pose_frontal.jpg',
    description: 'Pose de frente, cuerpo completo',
  },
  medio_perfil: {
    name: 'Medio Perfil',
    image: '/modelos/pose_medio_perfil.jpg',
    description: 'Pose 3/4, ángulo dinámico',
  },
  espalda: {
    name: 'Espalda',
    image: '/modelos/pose_espalda.jpg',
    description: 'Pose de espalda, mostrando trasero',
  },
  detalle_pantalon: {
    name: 'Detalle Pantalón',
    image: '/modelos/pose_detalle_pantalon.jpg',
    description: 'Primer plano de piernas/pantalón',
  },
  detalle_superior: {
    name: 'Detalle Superior',
    image: '/modelos/pose_frontal.jpg',
    description: 'Primer plano de torso/parte superior',
  },
  no_claro: {
    name: 'Frontal (por defecto)',
    image: '/modelos/pose_frontal.jpg',
    description: 'No se pudo determinar, usando frontal',
  },
}

export class SmartAnalysisService {
  private apiKey: string
  private baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models'
  private modelName = 'gemini-3-pro-preview'

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  setApiKey(apiKey: string) {
    this.apiKey = apiKey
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

  async analyzePose(imageFile: File): Promise<SmartAnalysisResult> {
    try {
      if (!this.apiKey) {
        throw new Error('API key no configurada')
      }

      const imageBase64 = await this.fileToBase64(imageFile)

      const prompt = `Analiza esta imagen de una prenda de ropa y determina la POSE o ÁNGULO en que está fotografiada.

Clasifica ÚNICAMENTE en una de estas categorías:
1. "frontal" - La prenda se ve de frente, cuerpo completo o torso completo
2. "medio_perfil" - La prenda está en ángulo 3/4, ni de frente ni de costado
3. "espalda" - Se ve la parte trasera de la prenda
4. "detalle_pantalon" - Es un primer plano de pantalón/piernas/abajo
5. "detalle_superior" - Es un primer plano de remera/torso/arriba

Responde ÚNICAMENTE en este formato JSON:
{
  "pose": "una de las opciones anteriores",
  "confidence": 0.0 a 1.0,
  "description": "breve descripción de lo que ves"
}

NO agregues texto antes o después del JSON.`

      const requestBody = {
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: imageFile.type,
                  data: imageBase64,
                },
              },
            ],
          },
        ],
        generation_config: {
          temperature: 0.1,
          max_output_tokens: 1024,
        },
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
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''

      // Extraer JSON de la respuesta
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error('No se pudo parsear la respuesta')
      }

      const analysis = JSON.parse(jsonMatch[0])

      return {
        success: true,
        pose: analysis.pose as PoseType,
        confidence: analysis.confidence,
        recommendedModel: MODEL_POSES[analysis.pose as PoseType]?.name || 'Frontal',
      }
    } catch (error) {
      console.error('Error en análisis:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido',
      }
    }
  }

  getModelForPose(pose: PoseType): { name: string; image: string; description: string } {
    return MODEL_POSES[pose] || MODEL_POSES.frontal
  }

  getAllPoses(): Record<PoseType, { name: string; image: string; description: string }> {
    return MODEL_POSES
  }
}

export const smartAnalysisService = new SmartAnalysisService('')
