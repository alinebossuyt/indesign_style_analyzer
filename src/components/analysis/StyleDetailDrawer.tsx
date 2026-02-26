import React from 'react'
import { uiTheme } from '../../utils/colors'
import { StylePreviewBlock } from './StylePreviewBlock'

interface StyleDetailDrawerProps {
  style: any
  onClose: () => void
  onSelectAsReplacement?: (styleName: string) => void
}

export function StyleDetailDrawer({ style, onClose, onSelectAsReplacement }: StyleDetailDrawerProps) {
  const properties = Object.entries(style)
    .filter(([key]) => !['name', 'type', 'folder', 'basedOn', 'id', 'props'].includes(key))
    .map(([key, value]) => ({ key, value }))

  const styleProps = style.props ? Object.entries(style.props).map(([key, value]) => ({ key, value })) : []

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.3)',
          zIndex: 999,
        }}
      />
      
      {/* Drawer */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: 'min(100%, 500px)',
          height: '100vh',
          background: uiTheme.background,
          boxShadow: '-4px 0 16px rgba(0,0,0,0.15)',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          animation: 'slideInRight 250ms ease-out',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '24px',
          borderBottom: `1px solid ${uiTheme.border}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'start',
        }}>
          <div>
            <h2 style={{ color: uiTheme.text.primary, margin: '0 0 8px 0', fontSize: '20px', fontWeight: 600 }}>
              {style.name}
            </h2>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{
                background: style.type === 'paragraph' ? '#3b82f6' : '#f59e0b',
                color: 'white',
                fontSize: '12px',
                padding: '4px 8px',
                borderRadius: '4px',
                fontWeight: 500,
              }}>
                {style.type === 'paragraph' ? '¶ Paragraph' : 'A Character'}
              </span>
              {style.folder && (
                <span style={{
                  color: uiTheme.text.secondary,
                  fontSize: '12px',
                  padding: '4px 8px',
                  background: uiTheme.surface,
                  borderRadius: '4px',
                }}>
                  {style.folder}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: uiTheme.text.secondary,
              padding: '0',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {style.basedOn && (
            <div style={{
              background: uiTheme.surface,
              border: `1px solid ${uiTheme.border}`,
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '20px',
              fontSize: '14px',
            }}>
              <div style={{ color: uiTheme.text.secondary, marginBottom: '4px' }}>Based on</div>
              <div style={{ color: uiTheme.text.primary, fontWeight: 500 }}>{style.basedOn}</div>
            </div>
          )}

          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ color: uiTheme.text.primary, fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Preview</h3>
            <StylePreviewBlock style={style} />
          </div>

          <div>
            <h3 style={{ color: uiTheme.text.primary, fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>InDesign Properties</h3>
            <div style={{ background: uiTheme.surface, borderRadius: '6px', overflow: 'hidden', border: `1px solid ${uiTheme.border}` }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <tbody>
                  {styleProps.map(({ key, value }, idx) => (
                    <tr key={key} style={{ borderBottom: idx < styleProps.length - 1 ? `1px solid ${uiTheme.border}` : 'none' }}>
                      <td style={{ padding: '8px 12px', color: uiTheme.text.secondary, fontWeight: 600, width: '35%', verticalAlign: 'top' }}>
                        {key}
                      </td>
                      <td style={{ padding: '8px 12px', color: uiTheme.text.primary, wordBreak: 'break-word' }}>
                        {String(value)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {properties.length > 0 && (
            <div style={{ marginTop: '24px' }}>
              <h3 style={{ color: uiTheme.text.primary, fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Other Properties</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {properties.map(({ key, value }) => (
                  <div key={key} style={{
                    background: uiTheme.surface,
                    border: `1px solid ${uiTheme.border}`,
                    borderRadius: '6px',
                    padding: '12px',
                    fontSize: '12px',
                  }}>
                    <div style={{ color: uiTheme.text.secondary, marginBottom: '4px' }}>{key}</div>
                    <div style={{ color: uiTheme.text.primary, fontWeight: 500, wordBreak: 'break-word' }}>
                      {String(value)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {onSelectAsReplacement && (
          <div style={{
            padding: '24px',
            borderTop: `1px solid ${uiTheme.border}`,
            background: uiTheme.surface,
          }}>
            <button
              onClick={() => onSelectAsReplacement(style.name)}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: uiTheme.accent,
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '14px',
              }}
            >
              ★ Use as Replacement Target
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </>
  )
}
