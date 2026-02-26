import React, { useState, useEffect } from 'react'
import { uiTheme } from '../../utils/colors'

interface ReplacementDecisionProps {
  groupId: string
  group: string[]
  allStyles: any[]
  styleType: 'paragraph' | 'character'
  recommendedStyle: string
  onConfirmReplacement: (groupId: string, masterStyle: string, replacedStyles: string[]) => void
  onChangeKeepStyle?: (newStyle: string) => void
}

export function ReplacementDecision({
  groupId,
  group,
  allStyles,
  styleType,
  recommendedStyle,
  onConfirmReplacement,
  onChangeKeepStyle
}: ReplacementDecisionProps) {
  const [selectedMaster, setSelectedMaster] = useState(recommendedStyle)
  const [confirmedIndividually, setConfirmedIndividually] = useState<Set<string>>(new Set())
  const [skippedIndividually, setSkippedIndividually] = useState<Set<string>>(new Set())

  // Update selectedMaster when recommendedStyle changes (e.g., after wissel)
  useEffect(() => {
    setSelectedMaster(recommendedStyle)
    setConfirmedIndividually(new Set())
    setSkippedIndividually(new Set())
  }, [recommendedStyle])

  // Get all styles of the same type for dropdown
  const availableStyles = allStyles
    .filter(s => s.type === styleType)
    .map(s => s.name)

  const nonMasterStyles = group.filter(s => s !== selectedMaster)
  const allIndividuallyConfirmed = nonMasterStyles.every(s => confirmedIndividually.has(s))

  return (
    <div style={{
      background: uiTheme.surface,
      border: `1px solid ${uiTheme.border}`,
      borderRadius: '8px',
      padding: '16px',
      marginTop: '16px',
    }}>
      {/* Master Selection */}
      <div style={{
        display: 'flex',
        gap: '12px',
        alignItems: 'center',
        marginBottom: '16px',
        paddingBottom: '16px',
        borderBottom: `1px solid ${uiTheme.border}`,
      }}>
        <label style={{
          fontSize: '14px',
          fontWeight: 500,
          color: uiTheme.text.primary,
          minWidth: '120px',
        }}>
          Replace with:
        </label>
        <select
          value={selectedMaster}
          onChange={(e) => {
            setSelectedMaster(e.target.value)
            onChangeKeepStyle?.(e.target.value)
          }}
          style={{
            padding: '8px 12px',
            borderRadius: '6px',
            border: `1px solid ${uiTheme.border}`,
            background: uiTheme.background,
            color: uiTheme.text.primary,
            fontSize: '14px',
            fontWeight: 500,
            cursor: 'pointer',
            flex: 1,
          }}
        >
          <option value={selectedMaster} disabled>
            ★ {selectedMaster} (Recommended)
          </option>
          {group
            .filter(name => name !== selectedMaster)
            .map(name => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
        </select>
      </div>

      {/* Individual Confirmations */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{
          fontSize: '12px',
          fontWeight: 600,
          color: uiTheme.text.secondary,
          marginBottom: '8px',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
        }}>
          Confirm each replacement:
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {nonMasterStyles.map(styleName => {
            const isConfirmed = confirmedIndividually.has(styleName)
            const isSkipped = skippedIndividually.has(styleName)
            return (
              <div
                key={styleName}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  background: isSkipped ? '#fef5f5' : isConfirmed ? '#f0fdf4' : uiTheme.background,
                  border: `1px solid ${isSkipped ? '#fca5a5' : isConfirmed ? uiTheme.accent : uiTheme.border}`,
                  borderRadius: '6px',
                  transition: 'all 0.2s',
                  opacity: isSkipped ? 0.7 : 1,
                }}
              >
                <span style={{
                  flex: 1,
                  fontSize: '13px',
                  fontWeight: 500,
                  color: isSkipped ? uiTheme.text.tertiary : uiTheme.text.primary,
                  textDecoration: isSkipped ? 'line-through' : 'none',
                }}>
                  {styleName} → {selectedMaster}
                </span>

                {/* Confirm Button */}
                <button
                  onClick={() => {
                    const newConfirmed = new Set(confirmedIndividually)
                    const newSkipped = new Set(skippedIndividually)
                    
                    if (isSkipped) {
                      newSkipped.delete(styleName)
                    } else if (isConfirmed) {
                      newConfirmed.delete(styleName)
                    } else {
                      newConfirmed.add(styleName)
                    }
                    
                    setConfirmedIndividually(newConfirmed)
                    setSkippedIndividually(newSkipped)
                  }}
                  style={{
                    padding: '6px 12px',
                    background: isConfirmed ? uiTheme.accent : uiTheme.background,
                    color: isConfirmed ? 'white' : uiTheme.text.primary,
                    border: `1px solid ${uiTheme.border}`,
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600,
                    transition: 'all 0.2s',
                  }}
                  onMouseOver={(e) => {
                    const btn = e.currentTarget as HTMLButtonElement
                    if (!isConfirmed) {
                      btn.style.background = uiTheme.surface
                    }
                  }}
                  onMouseOut={(e) => {
                    const btn = e.currentTarget as HTMLButtonElement
                    if (!isConfirmed) {
                      btn.style.background = uiTheme.background
                    }
                  }}
                  disabled={isSkipped}
                >
                  {isConfirmed ? '✓ Confirmed' : 'Confirm'}
                </button>

                {/* Skip Button (for edge case 3+ styles) */}
                {group.length > 2 && (
                  <button
                    onClick={() => {
                      const newSkipped = new Set(skippedIndividually)
                      const newConfirmed = new Set(confirmedIndividually)
                      
                      if (isSkipped) {
                        newSkipped.delete(styleName)
                      } else {
                        newSkipped.add(styleName)
                        newConfirmed.delete(styleName)
                      }
                      
                      setSkippedIndividually(newSkipped)
                      setConfirmedIndividually(newConfirmed)
                    }}
                    style={{
                      padding: '6px 12px',
                      background: isSkipped ? '#fee2e2' : uiTheme.background,
                      color: isSkipped ? '#991b1b' : uiTheme.text.secondary,
                      border: `1px solid ${isSkipped ? '#fca5a5' : uiTheme.border}`,
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 600,
                      transition: 'all 0.2s',
                    }}
                    title="Skip this style - don't replace it"
                  >
                    {isSkipped ? '✗ Skipped' : 'Skip'}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{
        display: 'flex',
        gap: '12px',
        justifyContent: 'flex-end',
      }}>
        <button
          onClick={() => {
            // Filter out skipped styles - only confirm those that are not skipped
            const stylesToReplace = nonMasterStyles.filter(s => !skippedIndividually.has(s))
            if (stylesToReplace.length > 0) {
              onConfirmReplacement(groupId, selectedMaster, stylesToReplace)
            }
          }}
          disabled={nonMasterStyles.length === skippedIndividually.size}
          style={{
            padding: '10px 20px',
            background: nonMasterStyles.length === skippedIndividually.size ? uiTheme.text.tertiary : uiTheme.accent,
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: nonMasterStyles.length === skippedIndividually.size ? 'not-allowed' : 'pointer',
            fontWeight: 600,
            fontSize: '13px',
            transition: 'all 0.2s',
            opacity: nonMasterStyles.length === skippedIndividually.size ? 0.5 : 1,
          }}
        >
          ✓ Confirm Replacements
        </button>
      </div>
    </div>
  )
}
