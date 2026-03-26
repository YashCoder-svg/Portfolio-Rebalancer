import { LockKeyhole } from 'lucide-react'
import { Link } from 'react-router-dom'

function FeatureGate({ allowed, title, description, children }) {
  if (allowed) {
    return children
  }

  return (
    <div className="premium-lock">
      <div className="premium-lock__content">
        <div className="inline-flex rounded-2xl bg-[#f5b95c]/12 p-3 text-[#f5c978]">
          <LockKeyhole className="h-5 w-5" />
        </div>
        <h3 className="mt-4 text-xl font-semibold text-white">{title}</h3>
        <p className="mt-2 max-w-md text-sm leading-6 text-slate-300">{description}</p>
        <Link to="/pricing" className="btn-primary mt-5">
          Upgrade to Pro
        </Link>
      </div>
    </div>
  )
}

export default FeatureGate
