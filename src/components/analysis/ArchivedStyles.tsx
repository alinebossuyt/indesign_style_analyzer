import React from 'react'
import { uiTheme } from '../../utils/colors'
import { StylePreviewBlock } from './StylePreviewBlock'

interface Replacement {
  id: string
  replacedStyle: any
  replacedBy: any
  reason: string
  confirmedAt: Date
}

interface ArchivedStylesProps {
  replacements: Replacement[]
  onUndo: (replacementId: string) => void
  onExport: () => void
}

export function ArchivedStyles({
  replacements,
  onUndo,
  onExport
}: ArchivedStylesProps) {
  if (replacements.length === 0) {
    return null
  }

  return (
    <div style={{
      background: uiTheme.surface,
      border: `1px solid ${uiTheme.border}`,
      borderRadius: '12px',
      padding: '24px',
      marginTop: '32px',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        paddingBottom: '20px',
        borderBottom: `1px solid ${uiTheme.border}`,
      }}>
        <div>
          <h2 style={{
            color: uiTheme.text.primary,
            margin: '0 0 4px 0',
            fontSize: '18px',
            fontWeight: 600,
          }}>
            📦 Applied Replacements
          </h2>
          <p style={{
            color: uiTheme.text.secondary,
            margin: 0,
            fontSize: '13px',
          }}>
            {replacements.length} {replacements.length === 1 ? 'replacement' : 'replacements'} confirmed
          </p>
        </div>
        <button
          onClick={onExport}
          style={{
            padding: '10px 20px',
            background: uiTheme.accent,
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '13px',
          }}
        >
          📄 Export Report
        </button>
      </div>

      <div style={{ display: 'grid', gap: '16px' }}>
        {replacements.map((replacement) => (
          <div
            key={replacement.id}
            style={{
              background: uiTheme.background,
              border: `1px solid ${uiTheme.border}`,
              borderRadius: '8px',
              padding: '16px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px',
              alignItems: 'start',
            }}
          >
            {/* Left: Replaced Style */}
            <div>
              <div style={{
                fontSize: '12px',
                fontWeight: 600,
                color: uiTheme.text.secondary,
                marginBottom: '8px',
                textTransform: 'uppercase',
              }}>
                Replaced
              </div>
              <div style={{ marginBottom: '12px' }}>
                <h3 style={{
                  color: uiTheme.text.primary,
                  margin: '0 0 4px 0',
                  fontSize: '14px',
                  fontWeight: 600,
                }}>
                  {replacement.replacedStyle.name}
                </h3>
                <span style={{
                  display: 'inline-block',
                  fontSize: '11px',
                  padding: '2px 6px',
                  background: replacement.replacedStyle.type === 'paragraph' ? '#3b82f6' : '#f59e0b',
                  color: 'white',
                  borderRadius: '3px',
                  fontWeight: 500,
                }}>
                  {replacement.replacedStyle.type === 'paragraph' ? '¶' : 'A'}
                </span>
              </div>
              <div style={{ scale: '0.85', transformOrigin: 'top left' }}>
                <StylePreviewBlock style={replacement.replacedStyle} />
              </div>
            </div>

            {/* Right: Replace By */}
            <div>
              <div style={{
                fontSize: '12px',
                fontWeight: 600,
                color: uiTheme.accent,
                marginBottom: '8px',
                textTransform: 'uppercase',
              }}>
                Replaced By
              </div>
              <div style={{ marginBottom: '12px' }}>
                <h3 style={{
                  color: uiTheme.accent,
                  margin: '0 0 4px 0',
                  fontSize: '14px',
                  fontWeight: 600,
                }}>
                  {replacement.replacedBy.name}
                </h3>
                <span style={{
                  display: 'inline-block',
                  fontSize: '11px',
                  padding: '2px 6px',
                  background: replacement.replacedBy.type === 'paragraph' ? '#3b82f6' : '#f59e0b',
                  color: 'white',
                  borderRadius: '3px',
                  fontWeight: 500,
                }}>
                  {replacement.replacedBy.type === 'paragraph' ? '¶' : 'A'}
                </span>
              </div>
              <div style={{ scale: '0.85', transformOrigin: 'top left' }}>
                <StylePreviewBlock style={replacement.replacedBy} />
              </div>
            </div>

            {/* Bottom Info & Actions */}
            <div style={{
              gridColumn: '1 / -1',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'end',
              paddingTop: '16px',
              borderTop: `1px solid ${uiTheme.border}`,
              gap: '12px',
            }}>
              <div>
                <div style={{
                  fontSize: '12px',
                  color: uiTheme.text.secondary,
                  marginBottom: '4px',
                }}>
                  <strong>Reason:</strong> {replacement.reason}
                </div>
                <div style={{
                  fontSize: '11px',
                  color: uiTheme.text.tertiary,
                }}>
                  Confirmed: {new Date(replacement.confirmedAt).toLocaleString()}
                </div>
              </div>
              <button
                onClick={() => onUndo(replacement.id)}
                style={{
                  padding: '8px 16px',
                  background: uiTheme.surface,
                  border: `1px solid ${uiTheme.border}`,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  fontSize: '12px',
                  color: uiTheme.text.primary,
                  transition: 'all 0.2s',
                }}
                onMouseOver={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = uiTheme.border
                }}
                onMouseOut={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = uiTheme.surface
                }}
              >
                ↶ Undo
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
