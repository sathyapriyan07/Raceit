import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

interface HeroProps {
  title: string
  subtitle?: string
  imageUrl?: string
  gradient?: string
  height?: string
  children?: ReactNode
  overlay?: boolean
}

export default function Hero({ title, subtitle, imageUrl, gradient, height = 'h-[60vh] md:h-[75vh]', children, overlay = true }: HeroProps) {
  return (
    <div className={`relative ${height} overflow-hidden`}>
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
        />
      ) : (
        <div className="absolute inset-0 image-placeholder" />
      )}
      {overlay && (
        <div className={`absolute inset-0 ${gradient || 'bg-gradient-to-t from-f1-dark via-f1-dark/60 to-transparent'}`} />
      )}
      <div className="absolute inset-0 flex items-end">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-12 md:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            {subtitle && (
              <p className="text-sm md:text-base font-medium text-f1-red uppercase tracking-widest mb-2">
                {subtitle}
              </p>
            )}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-tight">
              {title}
            </h1>
            {children && <div className="mt-4">{children}</div>}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
