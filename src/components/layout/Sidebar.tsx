/**
 * Sidebar — responsive nav
 * Mobile  (<768px) : hidden sidebar + fixed bottom navigation bar (4 icons)
 * Tablet  (768–1279px): sidebar collapsed (icon only) by default
 * Desktop (≥1280px): expand/collapse behaviour (unchanged)
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import {
  IcoLive, IcoDashboard, IcoJournal, IcoAnalytics,
  IcoPerformance, IcoModules, IcoTrades, IcoRiskLab,
  IcoCompare, IcoSettings,
  IcoSearch, IcoLogout, IcoChevronLeft,
  LogoIcon,
} from '../atoms/icons';

/* ── Nav items ── */
interface NavItem {
  id:      string;
  label:   string;
  Icon:    React.ComponentType;
  enabled: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'live',        label: 'Live',        Icon: IcoLive,        enabled: true  },
  { id: 'dashboard',   label: 'Dashboard',   Icon: IcoDashboard,   enabled: true  },
  { id: 'journal',     label: 'Journal',     Icon: IcoJournal,     enabled: true  },
  { id: 'analytics',   label: 'Analytics',   Icon: IcoAnalytics,   enabled: true  },
  { id: 'performance', label: 'Performance', Icon: IcoPerformance, enabled: false },
  { id: 'modules',     label: 'Modules',     Icon: IcoModules,     enabled: false },
  { id: 'trades',      label: 'Trades',      Icon: IcoTrades,      enabled: false },
  { id: 'risk',        label: 'Risk Lab',    Icon: IcoRiskLab,     enabled: false },
  { id: 'compare',     label: 'Compare',     Icon: IcoCompare,     enabled: false },
  { id: 'settings',    label: 'Settings',    Icon: IcoSettings,    enabled: false },
];

/* Only the 4 enabled pages appear in the mobile bottom bar */
const MOBILE_NAV = NAV_ITEMS.filter(i => i.enabled);

interface Props {
  active:   string;
  status:   'LIVE' | 'STALE' | 'OFFLINE';
  updateAt: string | null;
}

export function Sidebar({ active }: Props) {
  const bp = useBreakpoint();
  const navigate = useNavigate();

  /* On tablet, start collapsed; on desktop, start expanded */
  const [collapsed, setCollapsed] = useState<boolean>(() => bp !== 'desktop');
  const [search,    setSearch]    = useState('');

  /* Sync initial collapsed state when breakpoint changes */
  useEffect(() => {
    if (bp === 'desktop') setCollapsed(false);
    else if (bp === 'tablet') setCollapsed(true);
    // mobile: sidebar is hidden entirely — no need to change collapsed state
  }, [bp]);

  /* ── Mobile: render only fixed bottom nav bar ── */
  if (bp === 'mobile') {
    return (
      <nav
        style={{
          position:        'fixed',
          bottom:          0,
          left:            0,
          right:           0,
          zIndex:          50,
          height:          '60px',
          backgroundColor: '#0d1117',
          borderTop:       '1px solid #1e2d45',
          display:         'flex',
          alignItems:      'center',
          justifyContent:  'space-around',
          padding:         '0 8px',
        }}
        aria-label="Bottom navigation"
      >
        {MOBILE_NAV.map(item => {
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              onClick={() => navigate(`/${item.id}`)}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              style={{
                display:         'flex',
                flexDirection:   'column',
                alignItems:      'center',
                justifyContent:  'center',
                gap:             '3px',
                flex:            1,
                height:          '100%',
                border:          'none',
                backgroundColor: 'transparent',
                color:           isActive ? '#2563eb' : '#4b5a7a',
                cursor:          'pointer',
                transition:      'color 0.18s ease',
                padding:         '0',
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = '#8899bb'; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = '#4b5a7a'; }}
            >
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px' }}>
                <item.Icon />
              </span>
              <span style={{ fontSize: '9px', fontWeight: isActive ? 700 : 500, lineHeight: 1 }}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    );
  }

  /* ── Tablet / Desktop: collapsible sidebar ── */
  const W_OPEN   = 240;
  const W_CLOSED = 64;
  const width    = collapsed ? W_CLOSED : W_OPEN;

  const filteredItems = NAV_ITEMS.filter(item =>
    collapsed || search === '' ||
    item.label.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <aside style={{
      width, minWidth: width,
      backgroundColor: '#0d1117',
      borderRight:     '1px solid #1e2d45',
      display:         'flex',
      flexDirection:   'column',
      height:          '100%',
      overflow:        'hidden',
      transition:      'width 0.3s cubic-bezier(0.4,0,0.2,1), min-width 0.3s cubic-bezier(0.4,0,0.2,1)',
      flexShrink:      0,
    }}>

      {/* ── Logo + toggle ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 12px', borderBottom: '1px solid #1e2d45',
        flexShrink: 0, minHeight: '64px', gap: '8px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden', flex: 1, minWidth: 0 }}>
          <div style={{
            width: '34px', height: '34px', flexShrink: 0,
            borderRadius: '10px', backgroundColor: '#2563eb',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <LogoIcon size={16} />
          </div>

          <span style={{
            fontWeight: 700, fontSize: '15px', color: '#e2e8f0',
            whiteSpace: 'nowrap', overflow: 'hidden',
            maxWidth:   collapsed ? '0px' : '120px',
            opacity:    collapsed ? 0 : 1,
            transition: 'max-width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.15s ease',
          }}>
            PTrack
          </span>
        </div>

        <button
          onClick={() => setCollapsed(c => !c)}
          aria-label={collapsed ? 'Buka sidebar' : 'Tutup sidebar'}
          title={collapsed ? 'Buka sidebar' : 'Tutup sidebar'}
          style={{
            flexShrink: 0, width: '28px', height: '28px',
            borderRadius: '8px', border: '1px solid #1e2d45',
            backgroundColor: 'transparent', color: '#4b5a7a',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', transition: 'color 0.2s, background-color 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = '#e2e8f0'; e.currentTarget.style.backgroundColor = '#1e2d45'; }}
          onMouseLeave={e => { e.currentTarget.style.color = '#4b5a7a'; e.currentTarget.style.backgroundColor = 'transparent'; }}
        >
          <IcoChevronLeft size={14} style={{
            transition: 'transform 0.3s cubic-bezier(0.4,0,0.2,1)',
            transform:  collapsed ? 'rotate(180deg)' : 'rotate(0deg)',
          }} />
        </button>
      </div>

      {/* ── Search bar ── */}
      <div style={{ padding: '10px 12px', flexShrink: 0 }}>
        <div style={{ position: 'relative', width: '100%' }}>
          <span style={{
            position: 'absolute',
            left:  collapsed ? '50%' : '10px',
            top:   '50%',
            transform: collapsed ? 'translate(-50%, -50%)' : 'translateY(-50%)',
            color: '#4b5a7a', pointerEvents: 'none', display: 'flex',
            transition: 'left 0.3s cubic-bezier(0.4,0,0.2,1), transform 0.3s cubic-bezier(0.4,0,0.2,1)',
          }}>
            <IcoSearch size={14} />
          </span>
          <input
            type="text"
            placeholder={collapsed ? '' : 'Cari menu…'}
            value={search}
            onChange={e => setSearch(e.target.value)}
            onClick={() => collapsed && setCollapsed(false)}
            readOnly={collapsed}
            style={{
              width: '100%', height: '36px',
              paddingLeft:  collapsed ? '0' : '32px',
              paddingRight: '10px',
              borderRadius: '10px', border: '1px solid #1e2d45',
              backgroundColor: '#141d2e', color: '#e2e8f0',
              fontSize: '12px', outline: 'none',
              boxSizing: 'border-box' as const,
              cursor: collapsed ? 'pointer' : 'text',
              transition: 'padding 0.3s cubic-bezier(0.4,0,0.2,1)',
            }}
          />
        </div>
      </div>

      {/* ── Nav items ── */}
      <nav style={{
        flex: 1, overflowY: 'auto', overflowX: 'hidden',
        padding: collapsed ? '4px 0' : '4px 8px',
        display: 'flex', flexDirection: 'column', gap: '2px',
      }}>
        {filteredItems.map(item => {
          const isActive  = item.id === active;
          const isEnabled = item.enabled;

          return (
            <button
              key={item.id}
              onClick={() => isEnabled && navigate(`/${item.id}`)}
              disabled={!isEnabled}
              title={!isEnabled ? 'Segera hadir' : item.label}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              style={{
                width: '100%', display: 'flex', alignItems: 'center',
                justifyContent: collapsed ? 'center' : 'flex-start',
                gap: '10px', padding: collapsed ? '0' : '0 12px',
                height: '40px', borderRadius: '10px', border: 'none',
                backgroundColor: isActive ? '#2563eb' : 'transparent',
                color: isActive ? '#fff' : isEnabled ? '#8899bb' : '#3a4a62',
                fontSize: '13px', fontWeight: isActive ? 600 : 500,
                cursor: isEnabled ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.18s ease, color 0.18s ease, transform 0.1s ease',
                flexShrink: 0, whiteSpace: 'nowrap', overflow: 'hidden', textAlign: 'left',
              }}
              onMouseEnter={e => {
                if (!isActive && isEnabled) {
                  e.currentTarget.style.backgroundColor = '#1e2d45';
                  e.currentTarget.style.color = '#e2e8f0';
                }
              }}
              onMouseLeave={e => {
                if (!isActive && isEnabled) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#8899bb';
                }
              }}
              onMouseDown={e => { if (isEnabled) e.currentTarget.style.transform = 'scale(0.97)'; }}
              onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)'; }}
            >
              <span style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '20px' }}>
                <item.Icon />
              </span>

              <span style={{
                overflow: 'hidden',
                maxWidth: collapsed ? '0px' : '160px',
                opacity:  collapsed ? 0 : 1,
                transition: 'max-width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.2s ease',
                whiteSpace: 'nowrap',
              }}>
                {item.label}
              </span>

              {!isEnabled && !collapsed && (
                <span style={{
                  marginLeft: 'auto', fontSize: '9px', fontWeight: 600,
                  letterSpacing: '0.05em', padding: '2px 6px', borderRadius: '4px',
                  backgroundColor: '#1e2d45', color: '#3a4a62', flexShrink: 0,
                }}>
                  SOON
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ── User profile ── */}
      <div style={{
        borderTop: '1px solid #1e2d45',
        padding:   collapsed ? '12px 0' : '12px 12px',
        flexShrink: 0, display: 'flex', alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        gap: '10px', minHeight: '64px',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          overflow: 'hidden', flex: 1, minWidth: 0,
          justifyContent: collapsed ? 'center' : 'flex-start',
        }}>
          <div
            onClick={() => collapsed && setCollapsed(false)}
            title={collapsed ? 'Buka sidebar' : ''}
            style={{
              width: '36px', height: '36px', flexShrink: 0,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '14px', color: '#fff',
              cursor: collapsed ? 'pointer' : 'default',
            }}
          >
            F
          </div>

          <div style={{
            overflow: 'hidden',
            maxWidth: collapsed ? '0px' : '140px',
            opacity:  collapsed ? 0 : 1,
            transition: 'max-width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.2s ease',
            flexShrink: 0,
          }}>
            <p style={{ fontSize: '12px', fontWeight: 600, color: '#e2e8f0', whiteSpace: 'nowrap', margin: 0 }}>Fahrul</p>
            <p style={{ fontSize: '10px', color: '#4b5a7a', whiteSpace: 'nowrap', margin: 0, marginTop: '1px' }}>fahrul@gmail.com</p>
          </div>
        </div>

        {!collapsed && (
          <button
            aria-label="Logout" title="Logout"
            style={{
              flexShrink: 0, width: '30px', height: '30px',
              borderRadius: '8px', border: '1px solid #1e2d45',
              backgroundColor: 'transparent', color: '#4b5a7a',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', transition: 'color 0.2s, background-color 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#f87171'; e.currentTarget.style.backgroundColor = 'rgba(248,113,113,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = '#4b5a7a'; e.currentTarget.style.backgroundColor = 'transparent'; }}
          >
            <IcoLogout size={16} />
          </button>
        )}
      </div>
    </aside>
  );
}
