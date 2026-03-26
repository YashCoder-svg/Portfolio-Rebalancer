function AlertsList({ alerts, onMarkRead }) {
  return (
    <div className="space-y-3">
      {alerts.length ? (
        alerts.map((alert) => (
          <div key={alert.id} className="rounded-3xl bg-slate-950/[0.04] p-4 dark:bg-white/6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">{alert.title}</p>
                  <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:bg-slate-950/40 dark:text-slate-300">
                    {alert.alert_type.replace('_', ' ')}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{alert.message}</p>
              </div>
              {!alert.is_read ? (
                <button type="button" className="btn-secondary shrink-0" onClick={() => onMarkRead(alert.id)}>
                  Mark Read
                </button>
              ) : (
                <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8a6a37] dark:text-[#d5b57a]">
                  Read
                </span>
              )}
            </div>
          </div>
        ))
      ) : (
        <div className="rounded-3xl bg-slate-950/[0.04] p-5 text-sm text-slate-500 dark:bg-white/6 dark:text-slate-400">
          No alerts right now. Allocation drift and crash-watch notices will appear here automatically.
        </div>
      )}
    </div>
  )
}

export default AlertsList
