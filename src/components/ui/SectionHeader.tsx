import { Link } from 'react-router-dom'

interface SectionHeaderProps {
  label?: string
  title: string
  linkTo?: string
  linkText?: string
}

export default function SectionHeader({ label, title, linkTo, linkText }: SectionHeaderProps) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <div className="min-w-0">
        {label && (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-f1-red">
            {label}
          </p>
        )}
        <h2 className="truncate text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
      </div>
      {linkTo && linkText && (
        <Link
          to={linkTo}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-white/10 px-3 text-xs font-semibold text-gray-400 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
        >
          {linkText}
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      )}
    </div>
  )
}
