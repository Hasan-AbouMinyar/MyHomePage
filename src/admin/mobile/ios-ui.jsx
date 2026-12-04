import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { iosIcon, useScrolled } from './ios-utils';

/* iOS 26 "Liquid Glass" building blocks for the phone dashboard (Tailwind + CSS only). */

/** Text button in the primary colour (used inside sheets and section headers). */
export function IosNavButton({ children, className, bold, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        'ios-press flex h-11 min-w-11 items-center justify-center gap-1 px-1 text-[17px] text-ios-primary disabled:opacity-30',
        bold && 'font-semibold',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** Round glass control (back, avatar, actions, accessory). */
export function IosGlassButton({ children, className, tint, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        'lg ios-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ios-label disabled:opacity-40',
        tint && 'text-ios-primary',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** iOS activity indicator: 8 spokes, revealed by `progress` (0–1) or spinning. */
export function IosActivityIndicator({ progress = 1, spinning = false, size = 26, className }) {
  const visible = spinning ? 8 : Math.round(Math.min(1, Math.max(0, progress)) * 8);
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={cn('text-ios-secondary', spinning && 'ios-spinner-spin', className)}
      aria-hidden="true"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <rect
          key={i}
          x="14.5"
          y="3"
          width="3"
          height="8"
          rx="1.5"
          fill="currentColor"
          opacity={i < visible ? 0.25 + (i / 8) * 0.75 : 0}
          transform={`rotate(${i * 45} 16 16)`}
        />
      ))}
    </svg>
  );
}

/**
 * Navigation bar. Glass buttons float over the content; when the page
 * scrolls, a progressive blur fades in behind them with the compact title.
 * Root screens show a 34px Large Title, sub screens a round back button.
 */
export function IosNavbar({ title, large = true, onBack, leading, trailing, subtitle, children }) {
  const scrolled = useScrolled(large ? 44 : 2);
  const compactVisible = !large || scrolled;

  return (
    <>
      <div className="sticky top-0 z-30" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div
          aria-hidden="true"
          className={cn(
            'ios-scroll-edge pointer-events-none absolute inset-x-0 top-0 -bottom-6 transition-opacity duration-300',
            compactVisible ? 'opacity-100' : 'opacity-0'
          )}
        />
        <div className="relative flex h-[60px] items-center gap-2 px-4">
          <div className="flex min-w-0 shrink-0 items-center gap-2">
            {onBack ? (
              <IosGlassButton onClick={onBack} aria-label="رجوع">
                <ChevronRight className="h-6 w-6" strokeWidth={2.3} />
              </IosGlassButton>
            ) : leading}
          </div>
          <p
            className={cn(
              'min-w-0 flex-1 truncate text-center text-[17px] font-semibold transition-all duration-300',
              compactVisible ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
            )}
            aria-hidden={!compactVisible}
          >
            {title}
          </p>
          <div className="flex shrink-0 items-center gap-2">{trailing}</div>
        </div>
      </div>
      {large && (
        <header className="relative z-10 px-5 pb-3">
          <h1 className="break-words text-[34px] font-bold leading-[41px] tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-[15px] leading-5 text-ios-secondary">{subtitle}</p>}
          {children}
        </header>
      )}
    </>
  );
}

export function IosSearch({ value, onChange, placeholder = 'بحث', className }) {
  return (
    <label className={cn('lg relative block h-11 rounded-full', className)}>
      <Search className="pointer-events-none absolute start-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ios-secondary" strokeWidth={2.2} />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        enterKeyHint="search"
        className="h-full w-full rounded-full bg-transparent ps-10 pe-10 text-[17px] text-ios-label outline-none placeholder:text-ios-secondary [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="ios-press absolute end-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-ios-secondary text-white dark:text-black"
          aria-label="مسح البحث"
        >
          <X className="h-3 w-3" strokeWidth={3} />
        </button>
      )}
    </label>
  );
}

const springTransition = 'inset-inline-start 420ms cubic-bezier(0.3, 1.25, 0.5, 1), width 300ms ease';

/** Segmented control on a glass track with a sliding glass thumb. */
export function IosSegmented({ options, value, onChange, className }) {
  const index = Math.max(0, options.findIndex((option) => option.value === value));
  const width = 100 / options.length;

  return (
    <div role="tablist" className={cn('relative flex h-10 rounded-full bg-ios-fill p-1', className)}>
      <span
        aria-hidden="true"
        className="absolute inset-y-1 rounded-full bg-white shadow-[0_2px_8px_rgb(0_0_0/0.12),0_0_0_0.5px_rgb(0_0_0/0.04)] dark:bg-zinc-700 dark:shadow-none"
        style={{
          width: `calc(${width}% - ${8 / options.length}px)`,
          insetInlineStart: `calc(${index * width}% + ${4 - (index * 8) / options.length}px)`,
          transition: springTransition,
        }}
      />
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative z-10 flex min-w-0 flex-1 items-center justify-center gap-1 truncate rounded-full px-1 text-[14px] transition-colors',
              active ? 'font-semibold text-ios-label' : 'font-medium text-ios-label/70'
            )}
          >
            <span className="truncate">{option.label}</span>
            {option.badge ? (
              <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ios-primary px-1 text-[11px] font-semibold tabular-nums text-ios-on-primary">
                {option.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function IosChip({ active, children, className, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        'ios-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[15px] font-medium',
        active ? 'bg-ios-primary text-ios-on-primary shadow-[0_4px_12px_-4px_rgb(0_0_0/0.4)]' : 'lg text-ios-label',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** Native <select> wrapped in any visual (keeps the system picker on iOS). */
export function IosSelect({ value, onChange, options, className, children, ...props }) {
  return (
    <label className={cn('relative inline-flex cursor-pointer', className)}>
      {children}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none text-base opacity-0"
        {...props}
      >
        {options.map(([optionValue, label]) => <option key={optionValue} value={optionValue}>{label}</option>)}
      </select>
    </label>
  );
}

/** Pop-up button: current value + chevron, opens the native picker. */
export function IosPicker({ value, onChange, options, className, ...props }) {
  return (
    <IosSelect value={value} onChange={onChange} options={options} className={cn('lg h-9 items-center rounded-full ps-3.5 pe-8 text-[15px] text-ios-primary', className)} {...props}>
      <span className="pointer-events-none truncate">{options.find(([v]) => v === value)?.[1] ?? value}</span>
      <ChevronLeft className="pointer-events-none absolute end-2.5 top-1/2 h-4 w-4 -translate-y-1/2 -rotate-90" strokeWidth={2.3} />
    </IosSelect>
  );
}

export function IosButton({ variant = 'filled', size = 'lg', className, children, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        'ios-press inline-flex min-w-0 items-center justify-center gap-2 rounded-full font-semibold disabled:opacity-40',
        size === 'lg' ? 'h-[50px] px-6 text-[17px]' : 'h-10 px-4 text-[15px]',
        variant === 'filled' && 'bg-ios-primary text-ios-on-primary shadow-[0_8px_20px_-10px_rgb(0_0_0/0.45)]',
        variant === 'tinted' && 'bg-ios-primary/[0.14] text-ios-primary',
        variant === 'glass' && 'lg text-ios-label',
        variant === 'destructive' && 'bg-ios-red/[0.12] text-ios-red',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function IosSectionHeader({ children, action }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 pb-2.5 pt-7">
      <h2 className="min-w-0 truncate text-[22px] font-bold leading-7">{children}</h2>
      {action}
    </div>
  );
}

export function IosCard({ className, as: Tag = 'div', ...props }) {
  return <Tag className={cn('lg-card rounded-[22px]', className)} {...props} />;
}

/** Inset grouped list on content glass, separators inset past the media. */
export function IosList({ className, children }) {
  return (
    <div className={cn('lg-card mx-4 overflow-hidden rounded-[22px]', className)}>
      <ul>{children}</ul>
    </div>
  );
}

export function IosListItem({ media, title, subtitle, after, footer, onClick, chevron = Boolean(onClick), className }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <li className="group relative">
      <Tag
        type={onClick ? 'button' : undefined}
        onClick={onClick}
        className={cn(
          'flex w-full items-center gap-3 px-4 py-3 text-start transition-colors',
          onClick && 'active:bg-ios-label/[0.06]',
          className
        )}
      >
        {media}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-baseline gap-2">
            <div className="min-w-0 flex-1 truncate text-[17px] leading-[22px]">{title}</div>
            {after && <div className="shrink-0 whitespace-nowrap text-[14px] text-ios-secondary">{after}</div>}
          </div>
          {subtitle && <div className="mt-0.5 truncate text-[15px] leading-5 text-ios-secondary">{subtitle}</div>}
          {footer}
        </div>
        {chevron && <ChevronLeft className="h-[18px] w-[18px] shrink-0 text-ios-secondary/70" strokeWidth={2.5} />}
      </Tag>
      <span aria-hidden="true" className="absolute bottom-0 end-0 start-4 h-px bg-[color:var(--ios-separator)] group-last:hidden" />
    </li>
  );
}

export function IosEmpty({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center px-10 py-16 text-center">
      {Icon && (
        <div className="lg mb-4 flex h-20 w-20 items-center justify-center rounded-[26px]">
          <Icon className="h-9 w-9 text-ios-secondary" strokeWidth={1.6} />
        </div>
      )}
      <p className="text-[20px] font-semibold">{title}</p>
      {text && <p className="mt-1.5 text-[15px] leading-6 text-ios-secondary">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function IosLoading({ className }) {
  return (
    <div className={cn('flex justify-center py-16', className)} role="status" aria-label="جارٍ التحميل">
      <IosActivityIndicator spinning />
    </div>
  );
}

export function IosSkeleton({ className }) {
  return <div className={cn('ios-skeleton rounded-lg', className)} />;
}

/** Placeholder rows shown on first load instead of a bare spinner. */
export function IosSkeletonList({ rows = 5, media = true }) {
  return (
    <div className="lg-card mx-4 overflow-hidden rounded-[22px]" role="status" aria-label="جارٍ التحميل">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3.5">
          {media && <IosSkeleton className="h-11 w-11 shrink-0 rounded-full" />}
          <div className="flex-1 space-y-2">
            <IosSkeleton className="h-3.5 w-1/2" />
            <IosSkeleton className="h-3 w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

function useBodyLock(open) {
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);
}

function useEscape(open, onClose) {
  const ref = useRef(onClose);
  ref.current = onClose;
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && ref.current?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
}

/**
 * Action sheet on glass. `actions`: [{ label, onClick, destructive, icon }].
 */
export function IosActionSheet({ open, onClose, title, message, header, actions }) {
  useBodyLock(open);
  useEscape(open, onClose);
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[70] font-arabic text-ios-label" dir="rtl" role="dialog" aria-modal="true">
      <button type="button" aria-label="إغلاق" className="absolute inset-0 bg-black/25 duration-200 animate-in fade-in dark:bg-black/50" onClick={onClose} />
      <div className="absolute inset-x-3 bottom-3 space-y-2.5 duration-300 animate-in fade-in slide-in-from-bottom-10 pb-safe">
        <div className="lg overflow-hidden rounded-[28px]">
          {(title || message || header) && (
            <div className="px-5 pb-3 pt-4 text-center">
              {header}
              {title && <p className="text-[13px] font-semibold text-ios-secondary">{title}</p>}
              {message && <p className="mt-0.5 text-[13px] leading-5 text-ios-secondary">{message}</p>}
            </div>
          )}
          <div className="px-2 pb-2">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => {
                  onClose();
                  action.onClick?.();
                }}
                className={cn(
                  'flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[20px] text-[18px] font-medium transition-colors active:bg-ios-label/[0.08]',
                  action.destructive ? 'text-ios-red' : 'text-ios-label'
                )}
              >
                {action.icon && <action.icon className="h-5 w-5" strokeWidth={1.9} />}
                {action.label}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="lg ios-press h-[56px] w-full rounded-full text-[18px] font-semibold text-ios-primary"
        >
          إلغاء
        </button>
      </div>
    </div>,
    document.body
  );
}

/** Modal sheet with glass close (✕) and confirm (✓) buttons. */
export function IosSheet({ open, onClose, title, doneLabel, onDone, doneDisabled, doneBusy, children }) {
  useBodyLock(open);
  useEscape(open, onClose);
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] font-arabic text-ios-label" dir="rtl" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="إغلاق" className="absolute inset-0 bg-black/25 duration-200 animate-in fade-in dark:bg-black/50" onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 flex max-h-[calc(100dvh-1.5rem)] flex-col overflow-hidden rounded-t-[34px] bg-white/[0.94] shadow-[0_-10px_40px_-10px_rgb(0_0_0/0.25)] backdrop-blur-2xl backdrop-saturate-150 duration-300 animate-in slide-in-from-bottom dark:bg-[#0c0c0e]/[0.92]">
        <div className="relative flex h-[68px] shrink-0 items-center justify-between px-4">
          <IosGlassButton onClick={onClose} aria-label="إلغاء">
            <X className="h-5 w-5" strokeWidth={2.3} />
          </IosGlassButton>
          <p className="pointer-events-none absolute inset-x-20 truncate text-center text-[17px] font-semibold">{title}</p>
          {onDone ? (
            <button
              type="button"
              onClick={onDone}
              disabled={doneDisabled}
              aria-label={doneLabel || 'تم'}
              className="ios-press flex h-11 w-11 items-center justify-center rounded-full bg-ios-primary text-ios-on-primary shadow-[0_6px_16px_-8px_rgb(0_0_0/0.45)] disabled:bg-ios-label/10 disabled:text-ios-secondary disabled:shadow-none"
            >
              {doneBusy ? <IosActivityIndicator spinning size={20} className="text-ios-on-primary" /> : <Check className="h-5 w-5" strokeWidth={2.6} />}
            </button>
          ) : <span className="w-11" />}
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain pb-10 pb-safe">{children}</div>
      </div>
    </div>,
    document.body
  );
}

/** Grouped form section: caption + rounded content glass. */
export function IosFormSection({ header, footer, children }) {
  return (
    <section className="px-4 pt-6">
      {header && <p className="px-4 pb-2 text-[13px] font-medium text-ios-secondary">{header}</p>}
      <div className="lg-card overflow-hidden rounded-[22px]">{children}</div>
      {footer && <p className="px-4 pt-2 text-[13px] leading-5 text-ios-secondary">{footer}</p>}
    </section>
  );
}

/**
 * Floating Liquid Glass tab bar with a sliding selection lens, plus an
 * optional round accessory button beside it (e.g. “+”).
 */
export function IosTabbar({ items, value, onChange, accessory }) {
  const index = Math.max(0, items.findIndex((item) => item.key === value));
  const width = 100 / items.length;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-4 pb-safe" aria-label="التنقل الرئيسي">
      <div className="mx-auto mb-2 flex max-w-lg items-end gap-3">
        <div className="lg relative flex h-[64px] min-w-0 flex-1 rounded-full p-1">
          <span
            aria-hidden="true"
            className="absolute inset-y-1 rounded-full bg-ios-tint/[0.12] dark:bg-ios-tint/[0.2]"
            style={{
              width: `calc(${width}% - ${8 / items.length}px)`,
              insetInlineStart: `calc(${index * width}% + ${4 - (index * 8) / items.length}px)`,
              transition: springTransition,
            }}
          />
          {items.map((item) => {
            const active = item.key === value;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onChange(item.key)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'ios-press relative z-10 flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[10.5px] font-semibold transition-colors',
                  active ? 'text-ios-tint' : 'text-ios-label'
                )}
              >
                <span className="relative">
                  <item.icon className="h-[25px] w-[25px]" {...iosIcon(active)} />
                  {item.badge ? (
                    <span className="absolute -end-3 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ios-tint px-1 text-[11px] font-bold tabular-nums text-white ring-2 ring-white/80 dark:ring-black/60">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  ) : null}
                </span>
                <span className="max-w-full truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
        {accessory && (
          <IosGlassButton
            onClick={accessory.onClick}
            aria-label={accessory.label}
            className="h-[64px] w-[64px] text-ios-tint"
          >
            <accessory.icon className="h-7 w-7" strokeWidth={2.2} />
          </IosGlassButton>
        )}
      </div>
    </nav>
  );
}

/** Contact-style initials avatar in neutral grey. */
export function IosMonogram({ name, className }) {
  const text = String(name || '');
  const parts = text.trim().split(/\s+/).filter(Boolean);
  const letters = ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || '؟';
  return (
    <span
      aria-hidden="true"
      className={cn(
        'ios-monogram flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[15px] font-semibold',
        className
      )}
    >
      {letters}
    </span>
  );
}
