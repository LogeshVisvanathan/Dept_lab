export default function Card({ title, subtitle, action, children, className='' }) {
  return (
    <div className={`bg-surface rounded-2xl shadow-card p-6 ${className}`}>
      {(title||action) && (
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            {title    && <div className="text-lg font-bold text-head">{title}</div>}
            {subtitle && <div className="text-sm text-muted mt-0.5">{subtitle}</div>}
          </div>
          {action && <div className="flex-shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </div>
  )
}
