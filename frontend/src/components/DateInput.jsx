import React, { useState, useEffect, useRef } from 'react';
import { Calendar, X } from 'lucide-react';
import { formatDate, parseDisplayToIso } from '../utils/dateFormat';

/**
 * YRP-style Day-First DateInput:
 * - Displays & accepts DD-MM-YYYY (or DD/MM/YYYY) typed directly
 * - Emits standard ISO YYYY-MM-DD for backend APIs
 * - Includes native calendar picker button & clear action
 */
export const DateInput = ({
  value = '',
  onChange,
  placeholder = 'DD-MM-YYYY',
  required = false,
  showClear = false,
  id,
  className = ''
}) => {
  const [text, setText] = useState(value ? formatDate(value, '') : '');
  const nativeRef = useRef(null);

  useEffect(() => {
    setText(value ? formatDate(value, '') : '');
  }, [value]);

  const commitText = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      onChange?.('');
      return;
    }
    const iso = parseDisplayToIso(trimmed);
    if (iso) {
      setText(formatDate(iso, ''));
      onChange?.(iso);
    } else {
      // Revert to last valid value
      setText(value ? formatDate(value, '') : '');
    }
  };

  const openNativePicker = () => {
    if (!nativeRef.current) return;
    if (typeof nativeRef.current.showPicker === 'function') {
      nativeRef.current.showPicker();
    } else {
      nativeRef.current.focus();
      nativeRef.current.click();
    }
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        required={required}
        value={text}
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
        onBlur={(e) => commitText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            commitText(e.currentTarget.value);
          }
        }}
        className="dcare-input pr-14 tabular-nums text-[13px]"
      />
      <input
        ref={nativeRef}
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        value={value || ''}
        onChange={(e) => {
          const iso = e.target.value;
          setText(iso ? formatDate(iso, '') : '');
          onChange?.(iso);
        }}
        className="sr-only"
      />
      <div className="absolute right-2 flex items-center gap-1">
        {showClear && value && (
          <button
            type="button"
            onClick={() => {
              setText('');
              onChange?.('');
            }}
            className="p-1 rounded hover:bg-black/10 transition"
            style={{ color: 'var(--text-muted)' }}
            title="Clear date"
          >
            <X size={13} />
          </button>
        )}
        <button
          type="button"
          onClick={openNativePicker}
          className="p-1 rounded hover:bg-black/10 transition"
          style={{ color: 'var(--text-secondary)' }}
          title="Choose date"
        >
          <Calendar size={14} />
        </button>
      </div>
    </div>
  );
};
