export default function PageHeader({
  title,
  subtitle,
  actionLabel,
  actionIcon: ActionIcon,
  onAction,
  actionVariant = "brand",
  secondaryAction,
}) {
  const buttonStyles = {
    brand: "bg-brand hover:bg-brand-hover text-surface",
    dark: "bg-dark hover:bg-dark-hover text-surface",
    danger: "bg-danger hover:bg-danger-hover text-surface",
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold text-ink-primary tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-ink-secondary mt-0.5">{subtitle}</p>
        )}
      </div>

      {(actionLabel || secondaryAction) && (
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {secondaryAction && (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface border border-line hover:bg-surface-subtle text-ink-primary text-sm font-semibold transition active:scale-95"
            >
              {secondaryAction.icon && <secondaryAction.icon />}
              <span>{secondaryAction.label}</span>
            </button>
          )}

          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-xs transition active:scale-95 ${buttonStyles[actionVariant] || buttonStyles.brand}`}
            >
              {ActionIcon && <ActionIcon />}
              <span>{actionLabel}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
