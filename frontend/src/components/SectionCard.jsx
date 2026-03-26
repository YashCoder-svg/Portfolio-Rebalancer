import MotionCard from './MotionCard'

function SectionCard({ title, subtitle, action, children, id, className = '' }) {
  return (
    <MotionCard id={id} className={`glass-panel p-5 sm:p-6 ${className}`.trim()}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle ? <p className="muted mt-1 max-w-2xl">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </MotionCard>
  )
}

export default SectionCard
