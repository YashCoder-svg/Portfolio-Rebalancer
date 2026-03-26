import { motion } from 'framer-motion'

function MotionCard({ children, className = '', delay = 0, as = 'div', ...props }) {
  const Component = motion[as]

  return (
    <Component
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut', delay }}
      whileHover={{ y: -6, scale: 1.01 }}
      className={className}
      {...props}
    >
      {children}
    </Component>
  )
}

export default MotionCard
