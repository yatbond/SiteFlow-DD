import { type ReactNode, type ButtonHTMLAttributes } from 'react';
import { useI18n } from '../i18n';

// ---- Button ----
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-150 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-amber-500 hover:bg-amber-600 text-gray-900 dark:bg-amber-500 dark:hover:bg-amber-400',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-200',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
    ghost: 'bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300',
  };
  const sizes = {
    sm: 'h-10 px-3 text-sm',
    md: 'h-12 px-4 text-base',     // 48px — glove-friendly minimum
    lg: 'h-14 px-6 text-lg',       // 56px — large outdoor target
  };
  const width = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${width} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

// ---- Card ----
interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({ children, className = '', padding = 'md' }: CardProps) {
  const pads = { none: '', sm: 'p-3', md: 'p-4', lg: 'p-6' };
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 ${pads[padding]} ${className}`}>
      {children}
    </div>
  );
}

// ---- Input ----
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', id, ...props }: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full h-12 px-3 rounded-lg border text-base transition-colors
          bg-white dark:bg-gray-900
          border-gray-300 dark:border-gray-600
          text-gray-900 dark:text-gray-100
          placeholder-gray-400 dark:placeholder-gray-500
          focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent
          ${error ? 'border-red-500 ring-1 ring-red-500' : ''}
          ${className}`}
        {...props}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}

// ---- Select ----
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: Array<{ value: string; label: string; labelZh?: string }>;
  placeholder?: string;
  error?: string;
}

export function Select({ label, options, placeholder, error, className = '', id, ...props }: SelectProps) {
  const { lang } = useI18n();
  const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full h-12 px-3 rounded-lg border text-base transition-colors appearance-none
          bg-white dark:bg-gray-900
          border-gray-300 dark:border-gray-600
          text-gray-900 dark:text-gray-100
          focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent
          ${error ? 'border-red-500 ring-1 ring-red-500' : ''}
          ${className}`}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>
            {lang === 'zh' && opt.labelZh ? opt.labelZh : opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}

// ---- Badge ----
interface BadgeProps {
  variant?: 'green' | 'yellow' | 'red' | 'gray' | 'blue' | 'suspicious';
  children: ReactNode;
}

export function Badge({ variant = 'gray', children }: BadgeProps) {
  const variants = {
    green: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    red: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    gray: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    suspicious: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
}

// ---- Sync Status Indicator ----
import type { SyncStatus } from '../../types';

export function SyncIndicator({ status }: { status: SyncStatus }) {
  const { t } = useI18n();
  const config: Record<SyncStatus, { icon: string; color: string; label: string }> = {
    synced: { icon: '✅', color: 'text-green-600 dark:text-green-400', label: t('sync.synced') },
    syncing: { icon: '🔄', color: 'text-amber-600 dark:text-amber-400', label: t('sync.syncing') },
    pending: { icon: '⏳', color: 'text-orange-600 dark:text-orange-400', label: t('sync.pending') },
  };
  const c = config[status];
  return (
    <span className={`inline-flex items-center gap-1 text-sm font-medium ${c.color}`}>
      <span className="animate-pulse">{c.icon}</span>
      <span>{c.label}</span>
    </span>
  );
}

// ---- Loading Spinner ----
export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' };
  return (
    <div className="flex items-center justify-center">
      <div className={`${sizes[size]} border-4 border-gray-200 dark:border-gray-600 border-t-amber-500 rounded-full animate-spin`} />
    </div>
  );
}

// ---- Empty State ----
export function EmptyState({ message }: { message: string }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center justify-center py-12 text-gray-400 dark:text-gray-500">
      <svg className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
      </svg>
      <p className="text-lg">{message || t('common.noData')}</p>
    </div>
  );
}