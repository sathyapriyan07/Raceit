import { motion } from 'framer-motion'

interface StatCardProps {
  label: string
  value: string | number
  color?: string
  icon?: React.ReactNode
}

export default function StatCard({ label, value, color = 'text-white', icon }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass rounded-2xl p-5 md:p-6"
    >
      <div className="flex items-center gap-3 mb-2">
        {icon && <span className="text-f1-red">{icon}</span>}
        <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">{label}</p>
      </div>
      <p className={`text-3xl md:text-4xl font-bold tracking-tight ${color}`}>
        {value}
      </p>
    </motion.div>
  )
}
