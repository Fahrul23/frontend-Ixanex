import React from 'react';

interface DateInputProps {
  value:    string;
  onChange: (v: string) => void;
  label?:   string;
}
export function DateInput({ value, onChange, label }: DateInputProps) {
  return (
    <input
      type="date"
      value={value}
      aria-label={label}
      onChange={e => onChange(e.target.value)}
      style={{
        backgroundColor: '#0d1117', color: '#e2e8f0',
        border: '1px solid #1e2d45', borderRadius: '8px',
        padding: '6px 10px', fontSize: '12px', outline: 'none',
        colorScheme: 'dark',
      }}
    />
  );
}

interface SearchInputProps {
  value:       string;
  onChange:    (v: string) => void;
  placeholder?: string;
  width?:       string;
}
export function SearchInput({ value, onChange, placeholder = 'Cari…', width = '200px' }: SearchInputProps) {
  return (
    <div style={{ position: 'relative' }}>
      <svg style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
        width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4b5a7a" strokeWidth="2">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <input
        type="text" value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        style={{
          width, height: '34px', paddingLeft: '30px', paddingRight: '10px',
          borderRadius: '8px', border: '1px solid #1e2d45',
          backgroundColor: '#0d1117', color: '#e2e8f0',
          fontSize: '12px', outline: 'none',
        }}
      />
    </div>
  );
}

interface SelectProps {
  value:    string;
  options:  string[];
  onChange: (v: string) => void;
  width?:   string;
}
export function Select({ value, options, onChange, width = '130px' }: SelectProps) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{
        backgroundColor: '#141d2e', color: '#e2e8f0',
        border: '1px solid #1e2d45', borderRadius: '8px',
        padding: '6px 10px', fontSize: '12px', outline: 'none',
        width, cursor: 'pointer',
      }}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
