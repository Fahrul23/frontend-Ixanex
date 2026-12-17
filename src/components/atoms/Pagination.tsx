import React from 'react';

export const PAGE_SIZE_OPTIONS = [5, 10, 25, 50, 100];

interface Props {
  total: number;
  page: number;
  pageSize: number;
  onPage: (p: number) => void;
  onPageSize: (s: number) => void;
}

export function Pagination({ total, page, pageSize, onPage, onPageSize }: Props) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const pages: (number | '…')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('…');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
    if (page < totalPages - 2) pages.push('…');
    pages.push(totalPages);
  }

  const btnBase: React.CSSProperties = {
    minWidth: '32px', height: '32px',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '8px', fontSize: '12px', fontWeight: 600,
    border: '1px solid #1e2d45', cursor: 'pointer', padding: '0 6px',
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '12px', color: '#6b7a99' }}>Baris per halaman</span>
        <select value={pageSize} onChange={e => { onPageSize(Number(e.target.value)); onPage(1); }}
          style={{ backgroundColor: '#141d2e', color: '#e2e8f0', border: '1px solid #1e2d45', borderRadius: '8px', padding: '4px 8px', fontSize: '12px', outline: 'none', cursor: 'pointer' }}>
          {PAGE_SIZE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <span style={{ fontSize: '12px', color: '#4b5a7a' }}>
          {total === 0 ? '0 trade' : `${from}–${to} dari ${total} trade`}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <button onClick={() => onPage(page - 1)} disabled={page === 1}
          style={{ ...btnBase, backgroundColor: '#141d2e', color: page === 1 ? '#2a3348' : '#8899bb', cursor: page === 1 ? 'not-allowed' : 'pointer' }}
          aria-label="Halaman sebelumnya">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6" /></svg>
        </button>

        {pages.map((p, i) =>
          p === '…'
            ? <span key={`e${i}`} style={{ color: '#4b5a7a', fontSize: '12px', padding: '0 4px' }}>…</span>
            : <button key={p} onClick={() => onPage(p as number)}
              style={{ ...btnBase, backgroundColor: p === page ? '#2563eb' : '#141d2e', color: p === page ? '#fff' : '#8899bb', borderColor: p === page ? '#2563eb' : '#1e2d45' }}>
              {p}
            </button>
        )}

        <button onClick={() => onPage(page + 1)} disabled={page === totalPages}
          style={{ ...btnBase, backgroundColor: '#141d2e', color: page === totalPages ? '#2a3348' : '#8899bb', cursor: page === totalPages ? 'not-allowed' : 'pointer' }}
          aria-label="Halaman berikutnya">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
        </button>
      </div>
    </div>
  );
}
