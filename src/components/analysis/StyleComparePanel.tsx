import React, { useState } from 'react'
import { uiTheme } from '../../utils/colors'
import { StylePreviewBlock } from './StylePreviewBlock'
import { StyleDetailDrawer } from './StyleDetailDrawer'

interface StyleComparePanelProps {
  group: string[]
  styles: any[]
  recommendedStyle: string
  onSelectStyle?: (styleName: string) => void
  onChangeKeepStyle?: (newKeepStyle: string) => void
  differences: Record<string, any>
}

export function StyleComparePanel({
  group,
  styles,
  recommendedStyle,
  onSelectStyle,
  onChangeKeepStyle,
  differences
}: StyleComparePanelProps) {
  const [selectedForDetail, setSelectedForDetail] = useState<any>(null)

  // Calculate which properties differ across styles
  const diffProperties = differences
    ? Object.entries(differences)
        .filter(([, values]: [string, any]) => {
          const vals = Array.isArray(values) ? values : [values]
          return new Set(vals.map(String)).size > 1
        })
        .map(([key]) => key)
    : []

  // Get all unique properties FROM props OBJECT, not from style object
  const allProperties = new Set<string>()
  styles.forEach(style => {
    Object.keys(style.props || {}).forEach(key => {
      allProperties.add(key)
    })
  })

  // Sort: differences first, then rest
  const sortedProperties = [
    ...diffProperties,
    ...Array.from(allProperties).filter(p => !diffProperties.includes(p))
  ]

  return (
    <>
      <div style={{
        overflowX: 'auto',
        marginBottom: '20px',
        borderRadius: '12px',
        border: `1px solid ${uiTheme.border}`,
        background: uiTheme.surface,
      }}>
        {/* Column Headers */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${group.length}, minmax(280px, 1fr))`,
          gap: '1px',
          background: uiTheme.border,
          padding: '1px',
          borderRadius: '12px 12px 0 0',
        }}>
          {group.map((styleName) => {
            const style = styles.find(s => s.name === styleName)
            const isRecommended = styleName === recommendedStyle

            return (
              <div
                key={styleName}
                onClick={() => onSelectStyle?.(styleName)}
                style={{
                  background: isRecommended ? '#f0fdf4' : '#fef9f5',
                  padding: '16px',
                  cursor: 'pointer',
                  position: 'relative',
                  border: isRecommended ? `2px solid ${uiTheme.accent}` : `1px solid ${uiTheme.border}`,
                  borderRadius: '8px',
                  boxShadow: isRecommended ? `0 0 0 2px ${uiTheme.accent}33` : 'none',
                  transition: 'all 0.3s ease',
                }}
              >
                {/* Header with star and replace/switch buttons */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '12px',
                }}>
                  <div style={{ flex: 1 }}>
                    {isRecommended && (
                      <div style={{
                        display: 'inline-block',
                        background: uiTheme.accent,
                        color: 'white',
                        fontSize: '12px',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontWeight: 600,
                        marginBottom: '8px',
                      }}>
                        ★ Bewaren
                      </div>
                    )}
                  </div>

                  {/* Switch/Use-as-basis button */}
                  {group.length === 2 ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onChangeKeepStyle?.(styleName)
                      }}
                      title="Wissel vervangingsrichting"
                      style={{
                        background: 'none',
                        border: `1px solid ${uiTheme.border}`,
                        padding: '6px 10px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: uiTheme.text.secondary,
                        transition: 'all 0.2s',
                      }}
                      onMouseOver={(e) => {
                        const btn = e.currentTarget as HTMLButtonElement
                        btn.style.background = uiTheme.surface
                        btn.style.color = uiTheme.accent
                      }}
                      onMouseOut={(e) => {
                        const btn = e.currentTarget as HTMLButtonElement
                        btn.style.background = 'none'
                        btn.style.color = uiTheme.text.secondary
                      }}
                    >
                      ⇄
                    </button>
                  ) : !isRecommended ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onChangeKeepStyle?.(styleName)
                      }}
                      style={{
                        background: uiTheme.accent,
                        color: 'white',
                        border: 'none',
                        padding: '6px 8px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '11px',
                        fontWeight: 600,
                        transition: 'all 0.2s',
                      }}
                      onMouseOver={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.opacity = '0.8'
                      }}
                      onMouseOut={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.opacity = '1'
                      }}
                    >
                      Gebruik als basis
                    </button>
                  ) : null}
                </div>
                
                <h4 style={{
                  color: uiTheme.text.primary,
                  margin: '0 0 12px 0',
                  fontSize: '16px',
                  fontWeight: 600,
                  wordBreak: 'break-word',
                }}>
                  {styleName}
                </h4>

                {!isRecommended && (
                  <div style={{
                    fontSize: '12px',
                    color: '#ea580c',
                    marginBottom: '8px',
                    fontWeight: 500,
                  }}>
                    → vervangen door {recommendedStyle}
                  </div>
                )}

                <div style={{
                  fontSize: '12px',
                  color: uiTheme.text.secondary,
                  marginBottom: '12px',
                  display: 'flex',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}>
                  <span style={{
                    background: style?.type === 'paragraph' ? '#3b82f6' : '#f59e0b',
                    color: 'white',
                    padding: '2px 6px',
                    borderRadius: '3px',
                    fontSize: '11px',
                    fontWeight: 500,
                  }}>
                    {style?.type === 'paragraph' ? '¶' : 'A'}
                  </span>
                </div>

                <div onClick={(e) => { e.stopPropagation(); setSelectedForDetail(style); }}>
                  <StylePreviewBlock style={style} onClick={() => {}} />
                </div>
              </div>
            )
          })}
        </div>

        {/* Properties Table */}
        <div style={{ padding: '1px', background: uiTheme.border }}>
          {sortedProperties.map((prop, idx) => {
            const isDifference = diffProperties.includes(prop)
            const propValues = group.map(name => {
              const style = styles.find(s => s.name === name)
              return style?.props?.[prop] ?? '—'
            })

            return (
              <div
                key={prop}
                style={{
                  display: 'grid',
                  gridTemplateColumns: `150px repeat(${group.length}, minmax(280px, 1fr))`,
                  gap: '1px',
                  background: uiTheme.border,
                  marginBottom: idx < sortedProperties.length - 1 ? '1px' : '0',
                }}
              >
                {/* Property Name */}
                <div style={{
                  background: isDifference ? uiTheme.surface : uiTheme.background,
                  padding: '12px',
                  fontSize: '13px',
                  fontWeight: isDifference ? 600 : 500,
                  color: isDifference ? uiTheme.accent : uiTheme.text.secondary,
                  borderRight: `1px solid ${uiTheme.border}`,
                }}>
                  {prop}
                </div>

                {/* Property Values */}
                {group.map((styleName, colIdx) => {
                  const isRecommended = styleName === recommendedStyle
                  const value = propValues[colIdx]
                  const isSame = new Set(propValues.map(String)).size === 1

                  return (
                    <div
                      key={`${prop}-${styleName}`}
                      style={{
                        background: isSame ? uiTheme.background : (
                          isRecommended ? '#f0fdf4' : '#fef2f2'
                        ),
                        padding: '12px',
                        fontSize: '13px',
                        color: isSame ? uiTheme.text.tertiary : uiTheme.text.primary,
                        opacity: isSame ? 0.7 : 1,
                        fontWeight: isDifference && !isSame ? 500 : 400,
                        wordBreak: 'break-word',
                        transition: 'all 0.2s',
                      }}
                      onMouseOver={(e) => {
                        (e.currentTarget as HTMLElement).style.background = uiTheme.surface
                      }}
                      onMouseOut={(e) => {
                        (e.currentTarget as HTMLElement).style.background = isSame ? uiTheme.background : (
                          isRecommended ? '#f0fdf4' : '#fef2f2'
                        )
                      }}
                    >
                      {String(value)}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>

      {selectedForDetail && (
        <StyleDetailDrawer
          style={selectedForDetail}
          onClose={() => setSelectedForDetail(null)}
        />
      )}
    </>
  )
}
