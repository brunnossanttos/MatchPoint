import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';

// ─── Button ─────────────────────────────────────────────────────────────────
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className = '', children, ...props }, ref) => {
    const base = 'inline-flex items-center gap-2 font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
    const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2 text-sm' };
    const variants = {
      primary: 'bg-[#75c017] hover:bg-[#8fd620] text-black',
      ghost: 'border border-white/10 text-gray-300 hover:bg-white/5 hover:text-white',
      danger: 'bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600/30',
    };
    return (
      <button ref={ref} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';

// ─── Input ───────────────────────────────────────────────────────────────────
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => (
    <div className="flex flex-col gap-1">
      {label && <label className="text-xs text-gray-400 font-medium">{label}</label>}
      <input
        ref={ref}
        className={`bg-[#1e1e1e] border rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 outline-none focus:border-[#75c017]/60 transition-colors ${
          error ? 'border-red-500/60' : 'border-white/10'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  )
);
Input.displayName = 'Input';

// ─── Select ──────────────────────────────────────────────────────────────────
interface SelectProps {
  label?: string;
  error?: string;
  options: { value: string | number; label: string }[];
  value: string | number;
  onChange: (value: string) => void;
}

export function Select({ label, error, options, value, onChange }: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-xs text-gray-400 font-medium">{label}</label>}
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className={`bg-[#1e1e1e] border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-[#75c017]/60 transition-colors ${
          error ? 'border-red-500/60' : 'border-white/10'
        }`}
      >
        {options.map(o => (
          <option key={o.value} value={o.value} style={{ background: '#1e1e1e' }}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  );
}

// ─── Card ────────────────────────────────────────────────────────────────────
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-xl p-5 ${className}`}
      style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      {children}
    </div>
  );
}

// ─── Modal ───────────────────────────────────────────────────────────────────
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl p-6"
        style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.1)' }}
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-base font-semibold mb-5" style={{ fontFamily: 'Poppins, sans-serif' }}>
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}

// ─── Badge ───────────────────────────────────────────────────────────────────
export function Badge({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${className}`}>
      {children}
    </span>
  );
}

// ─── PageHeader ──────────────────────────────────────────────────────────────
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-7">
      <h1 className="text-xl font-bold" style={{ fontFamily: 'Poppins, sans-serif' }}>
        {title}
      </h1>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

// ─── Spinner ─────────────────────────────────────────────────────────────────
export function Spinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="w-8 h-8 rounded-full border-2 border-[#75c017]/30 border-t-[#75c017] animate-spin" />
    </div>
  );
}

// ─── EmptyState ──────────────────────────────────────────────────────────────
export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-gray-600 text-sm">
      {message}
    </div>
  );
}

// ─── TeamEmblem ──────────────────────────────────────────────────────────────
export function TeamEmblem({ path, name, size = 32 }: { path: string | null; name: string; size?: number }) {
  if (path) {
    return (
      <img
        src={`http://localhost:5000${path}`}
        alt={name}
        width={size}
        height={size}
        className="rounded object-cover flex-shrink-0"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="rounded flex items-center justify-center bg-[#75c017]/20 text-[#75c017] font-bold text-xs flex-shrink-0"
      style={{ width: size, height: size, fontFamily: 'Poppins, sans-serif' }}
    >
      {name.slice(0, 2).toUpperCase()}
    </div>
  );
}
