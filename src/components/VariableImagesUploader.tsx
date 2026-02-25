import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, Image as ImageIcon } from 'lucide-react'
import type { GarmentItem } from '../types'

interface VariableImagesUploaderProps {
  items: GarmentItem[]
  onAddGarments: (files: File[]) => void
  onRemoveGarment: (id: string) => void
}

export function VariableImagesUploader({
  items,
  onAddGarments,
  onRemoveGarment,
}: VariableImagesUploaderProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      onAddGarments(acceptedFiles)
    },
    [onAddGarments]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpg', '.jpeg', '.png', '.webp'],
    },
    multiple: true,
  })

  const getStatusBadge = (status: GarmentItem['status']) => {
    switch (status) {
      case 'analyzing':
        return <span className="badge-primary">Analizando...</span>
      case 'processing':
        return <span className="badge-primary">Procesando...</span>
      case 'completed':
        return <span className="badge-success">Completado</span>
      case 'error':
        return <span className="badge-error">Error</span>
      default:
        return null
    }
  }

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
          isDragActive
            ? 'border-primary bg-primary/10'
            : 'border-muted hover:border-primary/50'
        }`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
            <Upload className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="font-medium">
              {isDragActive ? 'Soltá las imágenes aquí' : 'Arrastrá las prendas aquí'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              o hacé clic para seleccionar
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            JPG, PNG, WebP • Múltiples archivos
          </p>
        </div>
      </div>

      {/* Garments Grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="relative aspect-square rounded-lg overflow-hidden bg-muted group"
            >
              <img
                src={item.preview}
                alt={item.file.name}
                className="w-full h-full object-cover"
              />

              {/* Status Badge */}
              {getStatusBadge(item.status) && (
                <div className="absolute top-2 left-2">
                  {getStatusBadge(item.status)}
                </div>
              )}

              {/* Detected Pose */}
              {item.detectedPose && (
                <div className="absolute bottom-2 left-2 right-2">
                  <span className="badge bg-black/70 text-white text-[10px]">
                    {item.detectedPose.replace('_', ' ')}
                  </span>
                </div>
              )}

              {/* Remove Button */}
              <button
                onClick={() => onRemoveGarment(item.id)}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Error Overlay */}
              {item.error && (
                <div className="absolute inset-0 bg-red-500/80 flex items-center justify-center p-2">
                  <p className="text-xs text-white text-center">{item.error}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {items.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No hay prendas cargadas</p>
          <p className="text-xs mt-1">
            Las imágenes se analizarán automáticamente para detectar la pose
          </p>
        </div>
      )}
    </div>
  )
}
