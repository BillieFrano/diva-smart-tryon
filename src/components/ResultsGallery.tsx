import { useState } from 'react'
import { Download, X, ZoomIn, Archive, Check } from 'lucide-react'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import type { GarmentItem } from '../types'

interface ResultsGalleryProps {
  items: GarmentItem[]
}

export function ResultsGallery({ items }: ResultsGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const completedItems = items.filter((item) => item.status === 'completed' && item.result)

  const handleDownload = (item: GarmentItem) => {
    if (!item.result) return

    const link = document.createElement('a')
    link.href = item.result
    link.download = `diva-result-${item.file.name}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleDownloadAll = async () => {
    if (completedItems.length === 0) return

    const zip = new JSZip()
    const folder = zip.folder('diva-results')

    for (let i = 0; i < completedItems.length; i++) {
      const item = completedItems[i]
      if (item.result) {
        const response = await fetch(item.result)
        const blob = await response.blob()
        folder?.file(`result-${i + 1}.png`, blob)
      }
    }

    const content = await zip.generateAsync({ type: 'blob' })
    saveAs(content, `diva-results-${Date.now()}.zip`)
  }

  if (completedItems.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Check className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Los resultados aparecerán aquí</p>
        <p className="text-xs mt-1">
          Procesá las prendas para ver los resultados
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Resultados</h3>
          <p className="text-sm text-muted-foreground">
            {completedItems.length} de {items.length} completados
          </p>
        </div>

        {completedItems.length > 1 && (
          <button
            onClick={handleDownloadAll}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <Archive className="w-4 h-4" />
            Descargar ZIP
          </button>
        )}
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {completedItems.map((item) => (
          <div
            key={item.id}
            className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted group cursor-pointer"
            onClick={() => setSelectedImage(item.result!)}
          >
            <img
              src={item.result}
              alt={`Resultado de ${item.file.name}`}
              className="w-full h-full object-cover"
            />

            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-xs text-white truncate mb-2">
                  {item.file.name}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDownload(item)
                    }}
                    className="flex-1 bg-primary text-white text-xs py-2 rounded flex items-center justify-center gap-1"
                  >
                    <Download className="w-3 h-3" />
                    Descargar
                  </button>
                </div>
              </div>
            </div>

            {/* Zoom Icon */}
            <div className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <ZoomIn className="w-4 h-4 text-white" />
            </div>

            {/* Pose Badge */}
            {item.detectedPose && (
              <div className="absolute top-2 left-2">
                <span className="badge bg-black/70 text-white text-[10px]">
                  {item.detectedPose.replace('_', ' ')}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"
            onClick={() => setSelectedImage(null)}
          >
            <X className="w-5 h-5" />
          </button>

          <img
            src={selectedImage}
            alt="Vista ampliada"
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  )
}
