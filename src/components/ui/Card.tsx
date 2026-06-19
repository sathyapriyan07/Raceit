import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

interface CardProps {
  to?: string
  imageUrl?: string
  title: string
  subtitle?: string
  meta?: string
  children?: ReactNode
  className?: string
  aspectRatio?: string
}

export default function Card({ to, imageUrl, title, subtitle, meta, children, className = '', aspectRatio = 'aspect-[16/10]' }: CardProps) {
  const content = (
    <div className={`glass group h-full overflow-hidden rounded-xl card-hover ${className}`}>
      <div className={`${aspectRatio} relative overflow-hidden`}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        ) : (
          <div className="image-placeholder flex h-full w-full items-center justify-center">
            <span className="text-4xl font-bold text-white/30">{title.charAt(0)}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4">
          <h3 className="line-clamp-2 text-base font-bold leading-tight md:text-lg">{title}</h3>
          {subtitle && <p className="mt-1 truncate text-sm text-gray-300">{subtitle}</p>}
          {meta && <p className="mt-1 truncate text-xs text-gray-400">{meta}</p>}
        </div>
      </div>
      {children && <div className="p-4">{children}</div>}
    </div>
  )

  if (to) {
    return (
      <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
        <Link to={to}>{content}</Link>
      </motion.div>
    )
  }

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      {content}
    </motion.div>
  )
}
