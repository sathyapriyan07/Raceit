import { useRef } from 'react'
import SectionHeader from './SectionHeader'

interface CarouselSectionProps {
  label?: string
  title: string
  linkTo?: string
  linkText?: string
  children: React.ReactNode
}

export default function CarouselSection({ label, title, linkTo, linkText, children }: CarouselSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  function scroll(dir: 'left' | 'right') {
    if (!scrollRef.current) return
    const amount = scrollRef.current.clientWidth * 0.6
    scrollRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' })
  }

  return (
    <section className="relative py-6 md:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader label={label} title={title} linkTo={linkTo} linkText={linkText} />
      </div>
      <div className="relative group max-w-7xl mx-auto">
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 z-10 w-12 md:w-16 bg-gradient-to-r from-[#050505] to-transparent opacity-0 group-hover:opacity-100 transition-opacity hidden md:flex items-center justify-start pl-2"
        >
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div
          ref={scrollRef}
          className="carousel flex gap-4 overflow-x-auto px-4 pb-3 sm:px-6 lg:px-8"
        >
          {children}
        </div>
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 z-10 w-12 md:w-16 bg-gradient-to-l from-[#050505] to-transparent opacity-0 group-hover:opacity-100 transition-opacity hidden md:flex items-center justify-end pr-2"
        >
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </section>
  )
}
