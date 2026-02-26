import React, { useState } from 'react'
import { uiTheme } from '../../utils/colors'
import { StyleComparePanel } from './StyleComparePanel'
import { ReplacementDecision } from './ReplacementDecision'

interface DuplicateGroupProps {
  groupId: string
  group: string[]
  styles: any[]
  allStyles: any[]
  similarity: number
  differences: Record<string, any>
  recommendation: string
  recommendedStyle: string
  onConfirmReplacement: (groupId: string, masterStyle: string, replacedStyles: string[]) => void
  isResolved?: boolean
}

export function DuplicateGroup({
  groupId,
  group,
  styles,
  allStyles,
  similarity,
  differences,
  recommendation,
  recommendedStyle,
  onConfirmReplacement,
  isResolved = false
}: DuplicateGroupProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [chosenKeepStyle, setChosenKeepStyle] = useState(recommendedStyle)
  const styleType = styles[0]?.type || 'paragraph'

  return (
    <div style={{
      background: isResolved ? '#f0fdf4' : uiTheme.surface,
      border: `1px solid ${isResolved ? '#86efac' : uiTheme.border}`,
      borderRadius: '12px',
      padding: '16px',
      marginBottom: '16px',
      transition: 'all 0.3s',
      opacity: isResolved ? 0.8 : 1,
    }}>
      {/* Header - Click to expand */}
      <div
        onClick={() => !isResolved && setIsOpen(!isOpen)}
        style={{
          cursor: isResolved ? 'default' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div style={{ flex: 1, display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* Chevron */}
          <div style={{
            fontSize: '18px',
            transition: 'transform 0.3s',
            transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
          }}>
            ▶
          </div>

          {/* Similarity Badge */}
          <div style={{
            background: similarity > 0.9 ? '#ef4444' : similarity > 0.8 ? '#f97316' : '#eab308',
            color: 'white',
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: 600,
            minWidth: '60px',
            textAlign: 'center',
          }}>
            {(similarity * 100).toFixed(0)}% match
          </div>

          {/* Count Badge */}
          <div style={{
            background: uiTheme.background,
            border: `1px solid ${uiTheme.border}`,
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: 600,
            color: uiTheme.text.secondary,
          }}>
            {group.length} styles
          </div>

          {/* Type Badge */}
          <div style={{
            background: styleType === 'paragraph' ? '#3b82f6' : '#f59e0b',
            color: 'white',
            padding: '4px 12px',
            borderRadius: '4px',
            fontSize: '11px',
            fontWeight: 600,
          }}>
            {styleType === 'paragraph' ? '¶ Paragraph' : 'A Character'}
          </div>

          {/* Recommendation */}
          <div style={{
            flex: 1,
            color: uiTheme.text.secondary,
            fontSize: '13px',
            fontStyle: 'italic',
          }}>
            {recommendation}
          </div>

          {/* Resolved Badge */}
          {isResolved && (
            <div style={{
              background: '#86efac',
              color: '#166534',
              padding: '4px 12px',
              borderRadius: '4px',
              fontSize: '11px',
              fontWeight: 600,
            }}>
              ✓ Resolved
            </div>
          )}
        </div>
      </div>

      {/* Expanded Content */}
      {isOpen && !isResolved && (
        <div style={{
          marginTop: '20px',
          paddingTop: '20px',
          borderTop: `1px solid ${uiTheme.border}`,
          animation: 'fadeIn 300ms ease-out',
        }}>
          <StyleComparePanel
            group={group}
            styles={styles}
            recommendedStyle={chosenKeepStyle}
            onChangeKeepStyle={setChosenKeepStyle}
            differences={differences}
          />

          <ReplacementDecision
            groupId={groupId}
            group={group}
            allStyles={allStyles}
            styleType={styleType as 'paragraph' | 'character'}
            recommendedStyle={chosenKeepStyle}
            onConfirmReplacement={onConfirmReplacement}
            onChangeKeepStyle={setChosenKeepStyle}
          />
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            maxHeight: 0;
          }
          to {
            opacity: 1;
            maxHeight: 2000px;
          }
        }
      `}</style>
    </div>
  )
}
