import { useEffect, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export function InspectorSection({
  title,
  children,
  actions,
  defaultOpen = true
}: {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={`inspector-section${open ? ' open' : ''}`}>
      <header className="inspector-section-head">
        <button type="button" className="inspector-section-toggle" onClick={() => setOpen((value) => !value)}>
          <ChevronDown size={12} className="chevron" />
          {title}
        </button>
        {actions ? <div className="inspector-section-actions">{actions}</div> : null}
      </header>
      {open ? <div className="inspector-section-body">{children}</div> : null}
    </section>
  );
}

export function FieldRow({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="field-row">
      <span className="field-label">{label}</span>
      <span className="field-control" title={hint}>
        {children}
      </span>
    </label>
  );
}

export function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="field-grid">{children}</div>;
}

export function TextField({
  label,
  value,
  onCommit,
  placeholder,
  disabled
}: {
  label: string;
  value: string;
  onCommit: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => {
    if (draft !== value) onCommit(draft);
  };
  return (
    <FieldRow label={label}>
      <input
        className="text-input"
        value={draft}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            commit();
            (event.target as HTMLInputElement).blur();
          } else if (event.key === 'Escape') {
            setDraft(value);
            (event.target as HTMLInputElement).blur();
          }
        }}
      />
    </FieldRow>
  );
}

export function TextareaField({
  label,
  value,
  onCommit,
  rows = 4,
  placeholder
}: {
  label: string;
  value: string;
  onCommit: (value: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <FieldRow label={label}>
      <textarea
        className="text-area"
        rows={rows}
        value={draft}
        placeholder={placeholder}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => draft !== value && onCommit(draft)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setDraft(value);
            (event.target as HTMLTextAreaElement).blur();
          }
        }}
      />
    </FieldRow>
  );
}

export function NumberField({
  label,
  value,
  onCommit,
  min,
  max,
  step = 1,
  suffix,
  disabled
}: {
  label: string;
  value: number;
  onCommit: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  disabled?: boolean;
}) {
  const [draft, setDraft] = useState(String(Math.round(value * 100) / 100));
  useEffect(() => setDraft(String(Math.round(value * 100) / 100)), [value]);
  const commit = () => {
    const parsed = Number(draft);
    if (!Number.isFinite(parsed)) {
      setDraft(String(Math.round(value * 100) / 100));
      return;
    }
    let next = parsed;
    if (min !== undefined) next = Math.max(min, next);
    if (max !== undefined) next = Math.min(max, next);
    setDraft(String(Math.round(next * 100) / 100));
    if (next !== value) onCommit(next);
  };
  return (
    <FieldRow label={label}>
      <span className="number-wrap">
        <input
          className="text-input number-input"
          type="number"
          value={draft}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              commit();
              (event.target as HTMLInputElement).blur();
            } else if (event.key === 'Escape') {
              setDraft(String(value));
              (event.target as HTMLInputElement).blur();
            }
          }}
        />
        {suffix ? <span className="number-suffix">{suffix}</span> : null}
      </span>
    </FieldRow>
  );
}

export function ColorField({
  label,
  value,
  onCommit
}: {
  label: string;
  value: string;
  onCommit: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const safe = /^#[0-9a-f]{6}$/i.test(value) ? value : '#ffffff';
  const commit = () => {
    const next = draft.trim();
    if (next !== value && (next === 'transparent' || next === 'none' || /^#[0-9a-f]{3,8}$/i.test(next))) {
      onCommit(next);
    } else {
      setDraft(value);
    }
  };
  return (
    <FieldRow label={label}>
      <span className="color-field">
        <input
          type="color"
          className="color-swatch"
          value={safe}
          onChange={(event) => {
            setDraft(event.target.value);
            onCommit(event.target.value);
          }}
        />
        <input
          className="text-input color-text"
          value={draft}
          spellCheck={false}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              commit();
              (event.target as HTMLInputElement).blur();
            } else if (event.key === 'Escape') {
              setDraft(value);
              (event.target as HTMLInputElement).blur();
            }
          }}
        />
      </span>
    </FieldRow>
  );
}

export function SelectField<T extends string | number>({
  label,
  value,
  options,
  onCommit,
  disabled
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onCommit: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <FieldRow label={label}>
      <select
        className="select-input"
        value={value}
        disabled={disabled}
        onChange={(event) => {
          const raw = event.target.value;
          const match = options.find((option) => String(option.value) === raw);
          if (match) onCommit(match.value);
        }}
      >
        {options.map((option) => (
          <option key={String(option.value)} value={String(option.value)}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldRow>
  );
}

export function ToggleField({
  label,
  checked,
  onCommit,
  disabled
}: {
  label: string;
  checked: boolean;
  onCommit: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="toggle-row">
      <span>{label}</span>
      <input
        type="checkbox"
        className="toggle-input"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onCommit(event.target.checked)}
      />
      <span className="toggle-track" aria-hidden="true">
        <span className="toggle-thumb" />
      </span>
    </label>
  );
}

export function RangeField({
  label,
  value,
  onCommit,
  min = 0,
  max = 100,
  step = 1,
  suffix = '%'
}: {
  label: string;
  value: number;
  onCommit: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <FieldRow label={label}>
      <span className="range-field">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          onChange={(event) => setDraft(Number(event.target.value))}
          onPointerUp={() => onCommit(draft)}
          onKeyUp={() => onCommit(draft)}
          onBlur={() => onCommit(draft)}
        />
        <span className="range-value">{Math.round(draft)}{suffix}</span>
      </span>
    </FieldRow>
  );
}
