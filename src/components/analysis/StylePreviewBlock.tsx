import React from 'react'

interface StylePreviewBlockProps {
  style: {
    name: string
    type: 'paragraph' | 'character'
    props: Record<string, string>
  }
  size?: 'small' | 'large'
  onClick?: () => void
}

// Helper: convert "10 pt" to "10pt" or scale it
function parsePt(value: string | undefined, scale = 1): string | undefined {
  if (!value) return undefined
  const match = value.match(/([\d.]+)\s*pt/i)
  if (match) return `${parseFloat(match[1]) * scale}pt`
  return undefined
}

// Helper: resolve InDesign color names to hex
function resolveColor(value: string | undefined): string {
  if (!value) return '#000000'
  const map: Record<string, string> = {
    'Black': '#000000',
    'White': '#ffffff',
    'Red': '#cc0000',
    'Green': '#006600',
    'Blue': '#0000cc',
    'Cyan': '#009999',
    'Magenta': '#cc0099',
    'Yellow': '#cccc00',
    'None': 'transparent',
    'Paper': '#ffffff',
  }
  if (map[value]) return map[value]
  // Pantone or other colors: return neutral dark, name shown in spec bar
  return '#2a2825'
}

// Helper: parse font style tokens
function buildFontWeight(fontStyleName: string): string {
  if (/bold/i.test(fontStyleName)) return '700'
  if (/light/i.test(fontStyleName)) return '300'
  if (/semibold|demi/i.test(fontStyleName)) return '600'
  return '400'
}

function buildFontStyle(fontStyleName: string): string {
  if (/italic|oblique/i.test(fontStyleName)) return 'italic'
  return 'normal'
}

function resolveCapitalization(value: string | undefined): React.CSSProperties['textTransform'] {
  if (!value) return 'none'
  if (/allcaps|uppercase/i.test(value)) return 'uppercase'
  if (/smallcaps/i.test(value)) return 'lowercase'
  return 'none'
}

export function StylePreviewBlock({ style, size = 'small', onClick }: StylePreviewBlockProps) {
  // Convert InDesign property values to CSS
  const fontFamily = (style.props['Font'] || 'serif').split('\t')[0] || 'serif'
  const fontStyleName = style.props['Font Style'] || ''
  const fontSize = parsePt(style.props['Size'], size === 'large' ? 1.5 : 1) || '12pt'
  const lineHeight = parsePt(style.props['Leading'], size === 'large' ? 1.5 : 1)
  const color = resolveColor(style.props['Fill Color'])
  const fontWeight = buildFontWeight(fontStyleName)
  const fontStyleCss = buildFontStyle(fontStyleName)
  const textTransform = resolveCapitalization(style.props['Capitalization'])
  const textDecoration = style.props['Underline'] === 'true' ? 'underline' : 'none'

  const previewStyle: React.CSSProperties = {
    fontFamily: `"${fontFamily}", serif`,
    fontSize: fontSize,
    lineHeight: lineHeight || 'normal',
    color: color,
    fontWeight: fontWeight,
    fontStyle: fontStyleCss,
    textTransform: textTransform,
    textDecoration: textDecoration,
    padding: size === 'large' ? '20px' : '12px',
    background: '#ffffff',
    borderRadius: '4px',
    border: '1px solid #e5e5e0',
    minHeight: size === 'large' ? '80px' : '48px',
    display: 'flex',
    alignItems: 'center',
    wordBreak: 'break-word',
    cursor: onClick ? 'pointer' : 'default',
    transition: 'all 0.2s',
  }

  if (onClick) {
    previewStyle.boxShadow = '0 2px 8px rgba(0,0,0,0.1)'
  }

  const isChar = style.type === 'character'
  const sampleText = size === 'large'
    ? 'The quick brown fox jumps over the lazy dog'
    : 'The quick brown fox'

  return (
    <div onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div style={previewStyle}>
        {isChar ? (
          <span>
            <span
              style={{
                color: '#999',
                fontFamily: 'serif',
                fontSize: '13px',
                fontWeight: 'normal',
                fontStyle: 'normal',
              }}
            >
              Body text with{' '}
            </span>
            <span
              style={{
                fontFamily: `"${fontFamily}", serif`,
                fontSize: fontSize,
                color,
                fontWeight: fontWeight,
                fontStyle: fontStyleCss,
                textDecoration,
                textTransform,
              }}
            >
              {style.name}
            </span>
            <span
              style={{
                color: '#999',
                fontFamily: 'serif',
                fontSize: '13px',
                fontWeight: 'normal',
                fontStyle: 'normal',
              }}
            >
              {' '}applied here
            </span>
          </span>
        ) : (
          <span>{sampleText}</span>
        )}
      </div>

      {/* Spec bar below preview */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '6px',
          marginTop: '6px',
          fontSize: '11px',
          color: '#7a8669',
          fontFamily: '"DM Mono", monospace',
        }}
      >
        {style.props['Font'] && <span>{style.props['Font']}</span>}
        {style.props['Font Style'] && <span>· {style.props['Font Style']}</span>}
        {style.props['Size'] && <span>· {style.props['Size']}</span>}
        {style.props['Leading'] && <span>· {style.props['Leading']} leading</span>}
        {style.props['Fill Color'] && style.props['Fill Color'] !== 'Black' && (
          <span>· {style.props['Fill Color']}</span>
        )}
      </div>
    </div>
  )
}

