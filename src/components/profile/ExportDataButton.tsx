// Export data button with dropdown

import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Download, FileJson, FileSpreadsheet } from 'lucide-react'
import { exportUserData } from '../../lib/api'

export function ExportDataButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const handleExport = async (format: 'json' | 'csv') => {
    setLoading(true)
    setIsOpen(false)
    
    try {
      const blob = await exportUserData(format)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `momentum-data-${new Date().toISOString().split('T')[0]}.${format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Export failed:', err)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 
                 bg-surface border border-border rounded-xl
                 hover:shadow-soft transition-all disabled:opacity-50"
      >
        <Download className="w-4 h-4" />
        <span className="font-semibold">
          {loading ? 'Exporting...' : 'Export Data'}
        </span>
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute bottom-full mb-2 left-0 right-0 bg-surface 
                     border border-border rounded-xl shadow-medium overflow-hidden"
          >
            <button
              onClick={() => handleExport('json')}
              className="w-full flex items-center gap-3 px-4 py-3 
                       hover:bg-background transition-colors text-left"
            >
              <FileJson className="w-4 h-4 text-primary" />
              <div>
                <p className="font-medium text-sm">JSON Format</p>
                <p className="text-xs text-text-tertiary">Machine-readable data</p>
              </div>
            </button>
            
            <button
              onClick={() => handleExport('csv')}
              className="w-full flex items-center gap-3 px-4 py-3 
                       hover:bg-background transition-colors text-left border-t border-border"
            >
              <FileSpreadsheet className="w-4 h-4 text-success" />
              <div>
                <p className="font-medium text-sm">CSV Format</p>
                <p className="text-xs text-text-tertiary">Spreadsheet compatible</p>
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
