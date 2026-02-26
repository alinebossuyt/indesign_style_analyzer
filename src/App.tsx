import { useState, useRef, useEffect } from 'react'
import { demoData } from './utils/demoData'
import { createDuplicateGroups, buildFolderTree, similarityScore } from './utils/styleUtils'
import { uiTheme, vikaColors } from './utils/colors'
import { DuplicateGroup } from './components/analysis/DuplicateGroup'
import { ArchivedStyles } from './components/analysis/ArchivedStyles'

export default function App() {
  const [tab, setTab] = useState('overview')
  const [styleData, setStyleData] = useState<any>(demoData)
  const [filterText, setFilterText] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'paragraph' | 'character'>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [aiReport, setAiReport] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [selectedStyle, setSelectedStyle] = useState<any>(null)
  const [treeExpanded, setTreeExpanded] = useState<Set<string>>(new Set(['Root']))
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedComparison, setSelectedComparison] = useState<any>(null)
  const [replacedStyles, setReplacedStyles] = useState<Map<string, string>>(() => {
    if (typeof window === "undefined") return new Map()
    try {
      const saved = localStorage.getItem("indesign_replaced_styles")
      return saved ? new Map(JSON.parse(saved)) : new Map()
    } catch {
      return new Map()
    }
  })

  // Replacements tracking
  const [replacements, setReplacements] = useState<any[]>(() => {
    if (typeof window === "undefined") return []
    try {
      const saved = localStorage.getItem("indesign_replacements")
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  // Group decisions tracking
  const [groupDecisions, setGroupDecisions] = useState<Record<string, any>>({})

  // Persist replacedStyles to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("indesign_replaced_styles", JSON.stringify(Array.from(replacedStyles.entries())))
    } catch (e) {
      console.error("Failed to save replacements:", e)
    }
  }, [replacedStyles])

  // Persist replacements to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("indesign_replacements", JSON.stringify(replacements))
    } catch (e) {
      console.error("Failed to save replacement history:", e)
    }
  }, [replacements])

  const allStyles = [...(styleData?.paragraphStyles || []), ...(styleData?.characterStyles || [])].map((s: any, i: number) => ({
    ...s,
    type: s.type || (i < (styleData?.paragraphStyles?.length || 0) ? 'paragraph' : 'character')
  }))

  const paragraphStyles = allStyles.filter(s => s.type === 'paragraph')
  const characterStyles = allStyles.filter(s => s.type === 'character')

  const filteredStyles = allStyles.filter(s => {
    if (filterText && !s.name.toLowerCase().includes(filterText.toLowerCase())) return false
    if (filterType !== 'all' && s.type !== filterType) return false
    return true
  })

  const handleFileLoad = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        setStyleData(data)
      } catch {
        alert('Invalid JSON file')
      }
    }
    reader.readAsText(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const el = e.currentTarget as HTMLElement
    el.style.borderColor = uiTheme.border
    const files = e.dataTransfer.files
    if (files[0]) handleFileLoad(files[0])
  }

  // HTML Export with visual previews
  const resolveColorToHex = (value: string | undefined): string | null => {
    if (!value) return null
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
    }
    return map[value] || '#2a2825'
  }

  const buildInlineStyle = (props: Record<string, string>): string => {
    const parts: string[] = []
    if (props['Font']) {
      const fontFamily = props['Font'].split('\t')[0] || 'serif'
      parts.push(`font-family: "${fontFamily}", serif`)
    }
    const ptMatch = props['Size']?.match(/([\d.]+)\s*pt/)
    if (ptMatch) parts.push(`font-size: ${ptMatch[1]}pt`)
    const leadMatch = props['Leading']?.match(/([\d.]+)\s*pt/)
    if (leadMatch) parts.push(`line-height: ${leadMatch[1]}pt`)
    const color = resolveColorToHex(props['Fill Color'])
    if (color) parts.push(`color: ${color}`)
    if (/bold/i.test(props['Font Style'] || '')) parts.push('font-weight: bold')
    if (/italic/i.test(props['Font Style'] || '')) parts.push('font-style: italic')
    parts.push('padding: 16px')
    parts.push('background: white')
    parts.push('border: 1px solid #eee')
    parts.push('border-radius: 3px')
    parts.push('min-height: 48px')
    parts.push('display: flex')
    parts.push('align-items: center')
    return parts.join('; ')
  }

  const renderPropsTable = (props: Record<string, string>): string => {
    const rows = Object.entries(props)
      .map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`)
      .join('')
    return `<table class="props-table"><tbody>${rows}</tbody></table>`
  }

  const renderReplacement = (r: any, index: number): string => {
    return `
  <div class="replacement">
    <div class="replacement-header">
      <strong>${index}. ${r.replacedStyle.name}</strong> → 
      <strong>${r.replacedBy.name}</strong>
      <span class="type-badge">${r.replacedStyle.type === 'paragraph' ? '¶ Paragraph' : 'A Character'}</span>
      <span style="float:right;color:#999;font-size:12px">
        Bevestigd: ${new Date(r.confirmedAt).toLocaleString('nl-BE')}
      </span>
    </div>
    <div class="side-by-side">
      <div class="style-block replaced">
        <div class="label">Vervangen</div>
        <div class="style-name">${r.replacedStyle.name}</div>
        <div class="folder-path">📁 ${r.replacedStyle.folder || 'Root'}</div>
        <div class="preview" style="${buildInlineStyle(r.replacedStyle.props)}">
          The quick brown fox jumps over the lazy dog
        </div>
        ${renderPropsTable(r.replacedStyle.props)}
      </div>
      <div class="arrow-divider">→</div>
      <div class="style-block kept">
        <div class="label">Vervangen door</div>
        <div class="style-name">${r.replacedBy.name}</div>
        <div class="folder-path">📁 ${r.replacedBy.folder || 'Root'}</div>
        <div class="preview" style="${buildInlineStyle(r.replacedBy.props)}">
          The quick brown fox jumps over the lazy dog
        </div>
        ${renderPropsTable(r.replacedBy.props)}
      </div>
    </div>
    <div class="reason">Reden: ${r.reason}</div>
  </div>`
  }

  const generateHtmlReport = (reps: any[]): string => {
    return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8">
  <title>Style Replacement Report</title>
  <style>
    body {
      font-family: 'Georgia', serif;
      max-width: 1100px;
      margin: 0 auto;
      padding: 40px;
      color: #1a1a1a;
      background: #fafafa;
    }
    h1 { margin-bottom: 8px; color: #2a2825; }
    .summary { color: #666; margin-bottom: 32px; font-size: 14px; }
    .replacement {
      background: white;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 24px;
      margin-bottom: 24px;
      page-break-inside: avoid;
    }
    .replacement-header {
      font-size: 14px;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid #eee;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .type-badge {
      display: inline-block;
      background: #7a8669;
      color: white;
      padding: 2px 8px;
      border-radius: 3px;
      font-size: 11px;
      margin-left: 8px;
    }
    .side-by-side {
      display: grid;
      grid-template-columns: 1fr 40px 1fr;
      gap: 0;
      margin: 16px 0;
    }
    .style-block {
      padding: 20px;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
    .style-block.replaced {
      background: #fff8f8;
      border-color: #f0c0c0;
    }
    .style-block.kept {
      background: #f8fff8;
      border-color: #c0e0c0;
    }
    .label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #999;
      margin-bottom: 8px;
    }
    .style-name {
      font-size: 18px;
      font-weight: bold;
      margin: 8px 0;
    }
    .folder-path {
      font-size: 12px;
      color: #888;
      margin-bottom: 12px;
    }
    .preview {
      padding: 16px;
      background: white;
      border: 1px solid #eee;
      border-radius: 3px;
      margin: 12px 0;
      min-height: 48px;
      display: flex;
      align-items: center;
      word-break: break-word;
    }
    .props-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      margin-top: 12px;
    }
    .props-table td {
      padding: 6px 8px;
      border-bottom: 1px solid #eee;
    }
    .props-table td:first-child {
      color: #888;
      width: 40%;
      font-weight: 600;
    }
    .arrow-divider {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      color: #999;
    }
    .reason {
      padding: 12px 16px;
      background: #f9f9f7;
      border-left: 3px solid #c4622d;
      font-size: 13px;
      color: #555;
      margin-top: 12px;
    }
    @media print {
      body { padding: 20px; background: white; }
      .replacement { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <h1>Style Replacement Report</h1>
  <div class="summary">
    <p>Document: <strong>${styleData?.documentName || 'InDesign Styles'}</strong></p>
    <p>Gegenereerd: ${new Date().toLocaleString('nl-BE')}</p>
    <p>Totaal vervangingen: <strong>${reps.length}</strong></p>
  </div>
  <hr>
  ${reps.map((r, i) => renderReplacement(r, i + 1)).join('\n')}
</body>
</html>`
  }

  const paragraphCount = paragraphStyles.length
  const characterCount = characterStyles.length

  return (
    <div style={{ background: uiTheme.background, color: uiTheme.text.primary, minHeight: '100vh', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Navbar */}
      <nav style={{ background: uiTheme.surface, borderBottom: `1px solid ${uiTheme.border}`, padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 50, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <h1 style={{ color: uiTheme.accent, margin: 0, fontSize: '24px', fontWeight: 500 }}>InDesign Style Analyzer</h1>
        <div style={{ display: 'flex', gap: '4px' }}>
          {[
            { id: 'overview', label: 'Overview', icon: '📋' },
            { id: 'folders', label: 'Folders', icon: '📁' },
            { id: 'analysis', label: 'Analysis', icon: '🔍' },
            { id: 'print', label: 'Print', icon: '🖨️' }
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: '8px 16px',
              background: tab === t.id ? uiTheme.accent : 'transparent',
              color: tab === t.id ? 'white' : uiTheme.text.secondary,
              border: `1px solid ${tab === t.id ? uiTheme.accent : uiTheme.border}`,
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: tab === t.id ? 500 : 400,
              fontSize: '14px',
              transition: 'all 0.2s'
            }} onMouseOver={e => {
              if (tab !== t.id) (e.currentTarget as HTMLButtonElement).style.background = uiTheme.button.secondary
            }} onMouseOut={e => {
              if (tab !== t.id) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'
            }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Main */}
      <main style={{ maxWidth: '1600px', margin: '0 auto', padding: '40px 24px' }}>

        {/* TAB 1: Overview */}
        {tab === 'overview' && (
          <div>
            {/* File Loader */}
            <div
              onDragOver={(e) => {
                e.preventDefault()
                const el = e.currentTarget as HTMLElement
                el.style.borderColor = uiTheme.accent
                el.style.background = uiTheme.button.secondary
              }}
              onDragLeave={(e) => {
                const el = e.currentTarget as HTMLElement
                el.style.borderColor = uiTheme.border
                el.style.background = 'transparent'
              }}
              onDrop={handleDrop}
              style={{
                border: `2px dashed ${uiTheme.border}`,
                borderRadius: '12px',
                padding: '48px',
                textAlign: 'center',
                marginBottom: '40px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <p style={{ fontSize: '16px', marginBottom: '12px', color: uiTheme.text.secondary }}>
                Drop InDesign_Styles.json or browse
              </p>
              <button onClick={() => fileInputRef.current?.click()} style={{
                padding: '10px 20px',
                background: uiTheme.button.primary,
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 500,
                transition: 'all 0.2s'
              }} onMouseOver={e => (e.currentTarget as HTMLButtonElement).style.background = uiTheme.button.primaryHover}
                onMouseOut={e => (e.currentTarget as HTMLButtonElement).style.background = uiTheme.button.primary}>
                Browse Files
              </button>
              <input ref={fileInputRef} type="file" accept=".json" onChange={(e) => e.target.files?.[0] && handleFileLoad(e.target.files[0])} style={{ display: 'none' }} />
            </div>

            {/* Filter Bar */}
            <div style={{ background: uiTheme.surface, borderRadius: '12px', padding: '20px', marginBottom: '24px', border: `1px solid ${uiTheme.border}` }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                <input
                  type="text"
                  placeholder="Search styles..."
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  style={{
                    padding: '10px 12px',
                    background: uiTheme.background,
                    border: `1px solid ${uiTheme.border}`,
                    borderRadius: '6px',
                    color: uiTheme.text.primary,
                    fontSize: '14px'
                  }}
                />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as any)}
                  style={{
                    padding: '10px 12px',
                    background: uiTheme.background,
                    border: `1px solid ${uiTheme.border}`,
                    borderRadius: '6px',
                    color: uiTheme.text.primary,
                    fontSize: '14px'
                  }}
                >
                  <option value="all">All Types</option>
                  <option value="paragraph">¶ Paragraph Styles</option>
                  <option value="character">A Character Styles</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: uiTheme.text.secondary }}>
                <span><strong>{filteredStyles.length}</strong> styles · <strong>{paragraphCount}</strong> paragraph · <strong>{characterCount}</strong> character</span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {[
                    { mode: 'grid', label: 'Grid' },
                    { mode: 'list', label: 'List' }
                  ].map(m => (
                    <button key={m.mode} onClick={() => setViewMode(m.mode as any)} style={{
                      padding: '6px 12px',
                      background: viewMode === m.mode ? uiTheme.accent : uiTheme.surface,
                      color: viewMode === m.mode ? 'white' : uiTheme.text.secondary,
                      border: `1px solid ${viewMode === m.mode ? uiTheme.accent : uiTheme.border}`,
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '13px'
                    }}>
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Style Cards */}
            {viewMode === 'grid' ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                {filteredStyles.map(s => (
                  <StyleCardPreview key={s.name} style={s} onClick={() => setSelectedStyle(s)} />
                ))}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {filteredStyles.map(s => (
                  <div key={s.name} onClick={() => setSelectedStyle(s)} style={{
                    background: uiTheme.surface,
                    border: `1px solid ${uiTheme.border}`,
                    borderRadius: '8px',
                    padding: '12px 16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }} onMouseOver={e => (e.currentTarget as HTMLElement).style.background = uiTheme.button.secondary}
                    onMouseOut={e => (e.currentTarget as HTMLElement).style.background = uiTheme.surface}>
                    <div>
                      <div style={{ fontWeight: 500, color: uiTheme.text.primary }}>{s.name}</div>
                      <div style={{ fontSize: '13px', color: uiTheme.text.tertiary }}>
                        {s.props?.Font?.split('\t')[0] || 'Font'} · {s.props?.Size || '—'}
                      </div>
                    </div>
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 10px',
                      background: uiTheme.accent,
                      color: 'white',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}>
                      {s.type === 'paragraph' ? '¶' : 'A'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Folders */}
        {tab === 'folders' && (
          <div>
            <h2 style={{ color: uiTheme.text.primary, marginBottom: '8px', fontSize: '20px', fontWeight: 500 }}>Folder Structure</h2>
            <p style={{ color: uiTheme.text.tertiary, marginBottom: '24px', fontSize: '14px' }}>Organized by style type</p>

            {/* Paragraph Styles Section */}
            <div style={{ marginBottom: '40px' }}>
              <h3 style={{ color: uiTheme.accent, fontSize: '16px', fontWeight: 500, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                ¶ Paragraph Styles ({paragraphStyles.length})
              </h3>
              <div style={{
                background: uiTheme.surface,
                border: `1px solid ${uiTheme.border}`,
                borderRadius: '12px',
                padding: '16px',
                maxHeight: '400px',
                overflowY: 'auto'
              }}>
                <FolderTreeSection styles={paragraphStyles} />
              </div>
            </div>

            {/* Character Styles Section */}
            <div>
              <h3 style={{ color: uiTheme.accent, fontSize: '16px', fontWeight: 500, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                A Character Styles ({characterStyles.length})
              </h3>
              <div style={{
                background: uiTheme.surface,
                border: `1px solid ${uiTheme.border}`,
                borderRadius: '12px',
                padding: '16px',
                maxHeight: '400px',
                overflowY: 'auto'
              }}>
                <FolderTreeSection styles={characterStyles} />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Analysis */}
        {tab === 'analysis' && (
          <div>
            <h2 style={{ color: uiTheme.text.primary, marginBottom: '8px', fontSize: '20px', fontWeight: 500 }}>🔍 Advanced Analysis</h2>
            <p style={{ color: uiTheme.text.tertiary, marginBottom: '24px', fontSize: '14px' }}>
              Detect duplicate and near-duplicate styles, compare properties, and consolidate your style library
            </p>

            {!aiReport ? (
              <div style={{ textAlign: 'center', paddingTop: '60px', paddingBottom: '60px' }}>
                <button 
                  onClick={() => {
                    setLoading(true)
                    setTimeout(() => {
                      const groups = createDuplicateGroups(allStyles, 0.85)
                      setAiReport({
                        groups,
                        summary: `Analysis complete. Found ${groups.length} potential duplicate ${groups.length === 1 ? 'group' : 'groups'}.`
                      })
                      setLoading(false)
                    }, 1500)
                  }} 
                  disabled={loading} 
                  style={{
                    padding: '16px 32px',
                    background: loading ? uiTheme.button.secondary : uiTheme.accent,
                    color: loading ? uiTheme.text.secondary : 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontSize: '16px',
                    fontWeight: 500,
                    transition: 'all 0.2s'
                  }}
                >
                  {loading ? '🔄 Analyzing...' : '🤖 Run Analysis'}
                </button>
                {loading && <div style={{ marginTop: '24px', color: uiTheme.text.secondary, fontSize: '14px' }}>
                  Comparing {allStyles.length} styles... Detecting patterns...
                </div>}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {/* Summary */}
                <div style={{
                  background: uiTheme.surface,
                  border: `1px solid ${uiTheme.border}`,
                  borderRadius: '12px',
                  padding: '20px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '16px'
                }}>
                  <div>
                    <div style={{ color: uiTheme.text.secondary, fontSize: '12px', fontWeight: 600, marginBottom: '4px', textTransform: 'uppercase' }}>
                      Total Styles
                    </div>
                    <div style={{ color: uiTheme.accent, fontSize: '28px', fontWeight: 600 }}>
                      {allStyles.length}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: uiTheme.text.secondary, fontSize: '12px', fontWeight: 600, marginBottom: '4px', textTransform: 'uppercase' }}>
                     Duplicate Groups
                    </div>
                    <div style={{ color: uiTheme.accent, fontSize: '28px', fontWeight: 600 }}>
                      {aiReport.groups.length}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: uiTheme.text.secondary, fontSize: '12px', fontWeight: 600, marginBottom: '4px', textTransform: 'uppercase' }}>
                      Styles Possible to Consolidate
                    </div>
                    <div style={{ color: uiTheme.accent, fontSize: '28px', fontWeight: 600 }}>
                      {aiReport.groups.reduce((sum: number, g: any) => sum + (g.group.length - 1), 0)}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: uiTheme.text.secondary, fontSize: '12px', fontWeight: 600, marginBottom: '4px', textTransform: 'uppercase' }}>
                      Replacements Made
                    </div>
                    <div style={{ color: uiTheme.accent, fontSize: '28px', fontWeight: 600 }}>
                      {replacements.length}
                    </div>
                  </div>
                </div>

                {/* Duplicate Groups */}
                {aiReport.groups.length > 0 ? (
                  <div>
                    <h3 style={{ color: uiTheme.text.primary, fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>
                      Detected Duplicate Groups
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {aiReport.groups.map((group: any) => {
                        const groupStyles = allStyles.filter(s => group.group.includes(s.name))
                        const isResolved = groupDecisions[group.groupId]?.status === 'accepted'

                        return (
                          <DuplicateGroup
                            key={group.groupId}
                            groupId={group.groupId}
                            group={group.group}
                            styles={groupStyles}
                            allStyles={allStyles}
                            similarity={group.similarity}
                            differences={group.differences}
                            recommendation={group.recommendation}
                            recommendedStyle={group.keepStyle}
                            isResolved={isResolved}
                            onConfirmReplacement={(groupId, masterStyle, replacedList) => {
                              // Mark group as resolved
                              setGroupDecisions({
                                ...groupDecisions,
                                [groupId]: { status: 'accepted', chosenStyle: masterStyle }
                              })

                              // Add to replacements
                              replacedList.forEach(styleName => {
                                const replacement = {
                                  id: `rep_${Date.now()}_${styleName}`,
                                  replacedStyle: allStyles.find(s => s.name === styleName),
                                  replacedBy: allStyles.find(s => s.name === masterStyle),
                                  reason: group.rationale,
                                  confirmedAt: new Date()
                                }
                                setReplacements((prev: any[]) => [...prev, replacement])
                                
                                // Update replacedStyles Map
                                const newMap = new Map(replacedStyles)
                                newMap.set(styleName, masterStyle)
                                setReplacedStyles(newMap)
                              })
                            }}
                          />
                        )
                      })}
                    </div>
                  </div>
                ) : (
                  <div style={{
                    background: uiTheme.surface,
                    border: `1px solid ${uiTheme.border}`,
                    borderRadius: '12px',
                    padding: '40px 20px',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '48px', marginBottom: '12px' }}>✓</div>
                    <div style={{ color: uiTheme.text.primary, fontWeight: 600, marginBottom: '4px' }}>
                      No duplicates found
                    </div>
                    <div style={{ color: uiTheme.text.secondary, fontSize: '14px' }}>
                      Your style library looks clean!
                    </div>
                  </div>
                )}

                {/* Archived Styles */}
                {replacements.length > 0 && (
                  <ArchivedStyles
                    replacements={replacements}
                    onUndo={(replacementId) => {
                      const rep = replacements.find(r => r.id === replacementId)
                      if (rep) {
                        setReplacements(replacements.filter(r => r.id !== replacementId))
                        const newMap = new Map(replacedStyles)
                        newMap.delete(rep.replacedStyle.name)
                        setReplacedStyles(newMap)
                      }
                    }}
                    onExport={() => {
                      const html = generateHtmlReport(replacements)
                      const blob = new Blob([html], { type: 'text/html' })
                      const url = URL.createObjectURL(blob)
                      const a = document.createElement('a')
                      a.href = url
                      a.download = `StyleReport_${styleData?.documentName || 'InDesign'}.html`
                      document.body.appendChild(a)
                      a.click()
                      document.body.removeChild(a)
                      URL.revokeObjectURL(url)
                    }}
                  />
                )}

                {/* New Analysis Button */}
                <button 
                  onClick={() => {
                    setAiReport(null)
                    setGroupDecisions({})
                  }} 
                  style={{
                    padding: '10px 20px',
                    background: uiTheme.surface,
                    color: uiTheme.text.primary,
                    border: `1px solid ${uiTheme.border}`,
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 500,
                    fontSize: '14px',
                    transition: 'all 0.2s'
                  }} 
                  onMouseOver={e => (e.currentTarget as HTMLButtonElement).style.background = uiTheme.button.secondary}
                  onMouseOut={e => (e.currentTarget as HTMLButtonElement).style.background = uiTheme.surface}
                >
                  ← Run New Analysis
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Print */}
        {tab === 'print' && (
          <div>
            <h2 style={{ color: uiTheme.text.primary, marginBottom: '24px', fontSize: '20px', fontWeight: 500 }}>Print Preview</h2>
            <div style={{
              background: uiTheme.surface,
              border: `1px solid ${uiTheme.border}`,
              borderRadius: '12px',
              padding: '32px',
              maxHeight: '70vh',
              overflowY: 'auto'
            }}>
              <h1 style={{ color: uiTheme.text.primary, marginBottom: '8px' }}>{styleData?.document || 'Style Guide'}</h1>
              <p style={{ color: uiTheme.text.secondary, marginBottom: '32px', fontSize: '14px' }}>
                Generated from InDesign · {new Date().toLocaleDateString()}
              </p>

              {paragraphStyles.length > 0 && (
                <section style={{ marginBottom: '40px' }}>
                  <h2 style={{ color: uiTheme.accent, fontSize: '18px', fontWeight: 600, marginBottom: '16px', borderBottom: `2px solid ${uiTheme.border}`, paddingBottom: '8px' }}>
                    ¶ Paragraph Styles
                  </h2>
                  {paragraphStyles.map(s => (
                    <PrintStyleItem key={s.name} style={s} />
                  ))}
                </section>
              )}

              {characterStyles.length > 0 && (
                <section>
                  <h2 style={{ color: uiTheme.accent, fontSize: '18px', fontWeight: 600, marginBottom: '16px', borderBottom: `2px solid ${uiTheme.border}`, paddingBottom: '8px' }}>
                    A Character Styles
                  </h2>
                  {characterStyles.map(s => (
                    <PrintStyleItem key={s.name} style={s} />
                  ))}
                </section>
              )}
            </div>
            <button onClick={() => window.print()} style={{
              marginTop: '20px',
              padding: '10px 20px',
              background: uiTheme.button.primary,
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 500,
              fontSize: '14px'
            }}>
              🖨️ Print
            </button>
          </div>
        )}
      </main>

      {/* Detail Modal */}
      {selectedStyle && (
        <StyleDetailModal style={selectedStyle} onClose={() => setSelectedStyle(null)} />
      )}

      <style>{`
        @media print {
          nav { display: none; }
          body { background: white; }
        }
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: ${uiTheme.surface};
        }
        ::-webkit-scrollbar-thumb {
          background: ${uiTheme.border};
          border-radius: 4px;
        }
      `}</style>
    </div>
  )
}

function StyleCardPreview({ style, onClick }: { style: any; onClick: () => void }) {
  const fontFamily = style.props?.Font?.split('\t')[0] || 'system-ui'
  const fontSize = parseInt(style.props?.Size || '12')
  const color = Object.values(vikaColors).find(c => style.props?.Color?.includes(c as string)) || uiTheme.text.primary

  return (
    <div onClick={onClick} style={{
      background: uiTheme.surface,
      border: `1px solid ${uiTheme.border}`,
      borderRadius: '12px',
      overflow: 'hidden',
      cursor: 'pointer',
      transition: 'all 0.2s',
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }} onMouseOver={e => (e.currentTarget as HTMLElement).style.borderColor = uiTheme.accent}
      onMouseOut={e => (e.currentTarget as HTMLElement).style.borderColor = uiTheme.border}>

      {/* Preview Section */}
      <div style={{
        padding: '24px',
        background: uiTheme.background,
        borderBottom: `1px solid ${uiTheme.border}`,
        fontFamily: `'${fontFamily}', system-ui`,
        fontSize: Math.min(fontSize, 24),
        color: color,
        lineHeight: 1.4,
        minHeight: '80px',
        display: 'flex',
        alignItems: 'center'
      }}>
        <span>The quick brown fox</span>
      </div>

      {/* Info Section */}
      <div style={{ padding: '16px', flex: 1 }}>
        <h3 style={{ color: uiTheme.accent, margin: '0 0 8px 0', fontSize: '14px', fontWeight: 600 }}>
          {style.name}
        </h3>
        <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap' }}>
          <span style={{
            display: 'inline-block',
            padding: '3px 8px',
            background: uiTheme.accent,
            color: 'white',
            borderRadius: '3px',
            fontSize: '11px'
          }}>
            {style.type === 'paragraph' ? '¶ Paragraph' : 'A Character'}
          </span>
          {style.folder && (
            <span style={{
              fontSize: '11px',
              color: uiTheme.text.tertiary,
              padding: '3px 8px',
              background: uiTheme.button.secondary,
              borderRadius: '3px'
            }}>
              {style.folder}
            </span>
          )}
        </div>

        <div style={{ fontSize: '12px', color: uiTheme.text.secondary, lineHeight: 1.6 }}>
          <div><strong>Font:</strong> {fontFamily}</div>
          <div><strong>Size:</strong> {style.props?.Size || '—'}</div>
          {style.props?.Leading && <div><strong>Leading:</strong> {style.props.Leading}</div>}
        </div>
      </div>
    </div>
  )
}

function FolderTreeSection({ styles }: { styles: any[] }) {
  const folders = new Map<string, any[]>()

  styles.forEach(s => {
    const folder = s.folder || 'No Folder'
    if (!folders.has(folder)) folders.set(folder, [])
    folders.get(folder)!.push(s)
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {Array.from(folders.entries()).map(([folder, items]) => (
        <div key={folder}>
          <div style={{
            padding: '8px 12px',
            background: uiTheme.button.secondary,
            borderRadius: '4px',
            fontSize: '13px',
            fontWeight: 500,
            color: uiTheme.text.primary,
            cursor: 'default'
          }}>
            📁 {folder} ({items.length})
          </div>
          <div style={{ paddingLeft: '16px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {items.map(s => (
              <div key={s.name} style={{
                padding: '6px 12px',
                fontSize: '12px',
                color: uiTheme.text.secondary,
                borderRadius: '4px',
                display: 'flex',
                gap: '8px',
                alignItems: 'center'
              }}>
                <span style={{ color: uiTheme.accent }}>{s.type === 'paragraph' ? '¶' : 'A'}</span>
                <span>{s.name}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function DuplicateComparison({ dup, styleA, styleB, onCompare }: { dup: any; styleA: any; styleB: any; onCompare: () => void }) {
  return (
    <div style={{
      background: uiTheme.surface,
      border: `1px solid ${uiTheme.border}`,
      borderRadius: '10px',
      padding: '16px',
      display: 'grid',
      gridTemplateColumns: '1fr auto 1fr auto',
      gap: '12px',
      alignItems: 'center'
    }}>
      <div style={{ fontSize: '13px' }}>
        <div style={{fontWeight: 500, color: uiTheme.text.primary}}>{dup.group[0]}</div>
        <div style={{fontSize: '12px', color: uiTheme.text.tertiary}}>{styleA?.props?.Font?.split('\t')[0] || 'Style A'}</div>
      </div>

      <div style={{ textAlign: 'center', color: uiTheme.text.tertiary, padding: '0 8px' }}>
        <div style={{fontWeight: 600, fontSize: '14px', color: uiTheme.accent}}>{(dup.similarity * 100 | 0)}%</div>
        <div style={{fontSize: '11px'}}>similar</div>
      </div>

      <div style={{ fontSize: '13px' }}>
        <div style={{fontWeight: 500, color: uiTheme.text.primary }}>{dup.group[1]}</div>
        <div style={{fontSize: '12px', color: uiTheme.text.tertiary }}>{styleB?.props?.Font?.split('\t')[0] || 'Style B'}</div>
      </div>

      <button onClick={onCompare} style={{
        padding: '6px 12px',
        background: uiTheme.accent,
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '12px',
        fontWeight: 500,
        whiteSpace: 'nowrap'
      }}>
        View
      </button>
    </div>
  )
}

function StyleDetailModal({ style, onClose }: { style: any; onClose: () => void }) {
  const fontFamily = style.props?.Font?.split('\t')[0] || 'system-ui'
  const fontSize = parseInt(style.props?.Size || '12')
  const color = Object.values(vikaColors).find(c => style.props?.Color?.includes(c as string)) || uiTheme.text.primary

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: '16px'
    }} onClick={onClose}>
      <div style={{
        background: uiTheme.background,
        borderRadius: '12px',
        maxWidth: '600px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '32px'
      }} onClick={(e) => e.stopPropagation()}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '24px' }}>
          <h2 style={{ color: uiTheme.text.primary, margin: 0, fontSize: '22px', fontWeight: 600 }}>
            {style.name}
          </h2>
          <button onClick={onClose} style={{
            background: 'none',
            border: 'none',
            fontSize: '24px',
            cursor: 'pointer',
            color: uiTheme.text.secondary
          }}>
            ✕
          </button>
        </div>

        {/* Type Badge */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
          <span style={{
            display: 'inline-block',
            padding: '6px 12px',
            background: uiTheme.accent,
            color: 'white',
            borderRadius: '4px',
            fontSize: '13px',
            fontWeight: 500
          }}>
            {style.type === 'paragraph' ? '¶ Paragraph Style' : 'A Character Style'}
          </span>
          {style.folder && (
            <span style={{
              fontSize: '13px',
              color: uiTheme.text.secondary,
              padding: '6px 12px',
              background: uiTheme.surface,
              borderRadius: '4px'
            }}>
              📁 {style.folder}
            </span>
          )}
        </div>

        {/* Preview */}
        <div style={{
          background: uiTheme.surface,
          borderRadius: '8px',
          padding: '24px',
          marginBottom: '24px',
          fontFamily: `'${fontFamily}', system-ui`,
          fontSize: Math.min(fontSize, 32),
          color: color,
          lineHeight: 1.5,
          minHeight: '100px',
          display: 'flex',
          alignItems: 'center',
          borderLeft: `4px solid ${uiTheme.accent}`
        }}>
          <span>The quick brown fox jumps over the lazy dog.</span>
        </div>

        {/* Properties */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: uiTheme.text.primary, fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>
            Properties
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {Object.entries(style.props).map(([key, value]: [string, any]) => (
              <div key={key} style={{
                background: uiTheme.surface,
                padding: '12px',
                borderRadius: '6px'
              }}>
                <div style={{ fontSize: '11px', color: uiTheme.text.tertiary, marginBottom: '4px', fontWeight: 500 }}>
                  {key}
                </div>
                <div style={{ fontSize: '13px', color: uiTheme.text.primary, fontWeight: 500 }}>
                  {value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Close Button */}
        <button onClick={onClose} style={{
          width: '100%',
          padding: '10px',
          background: uiTheme.surface,
          border: `1px solid ${uiTheme.border}`,
          borderRadius: '6px',
          cursor: 'pointer',
          fontWeight: 500,
          color: uiTheme.text.primary,
          fontSize: '14px',
          transition: 'all 0.2s'
        }} onMouseOver={e => (e.currentTarget as HTMLButtonElement).style.background = uiTheme.button.secondary}
          onMouseOut={e => (e.currentTarget as HTMLButtonElement).style.background = uiTheme.surface}>
          Close
        </button>
      </div>
    </div>
  )
}

function PrintStyleItem({ style }: { style: any }) {
  const fontFamily = style.props?.Font?.split('\t')[0] || 'system-ui'

  return (
    <div style={{
      marginBottom: '24px',
      paddingBottom: '16px',
      borderBottom: `1px solid ${uiTheme.border}`
    }}>
      <h3 style={{
        color: uiTheme.text.primary,
        margin: '0 0 8px 0',
        fontSize: '14px',
        fontWeight: 600
      }}>
        {style.name}
      </h3>
      {style.folder && (
        <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: uiTheme.text.secondary }}>
          📁 {style.folder}
        </p>
      )}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '8px',
        fontSize: '12px'
      }}>
        {Object.entries(style.props).map(([k, v]: any) => (
          <div key={k} style={{ color: uiTheme.text.secondary }}>
            <strong style={{ color: uiTheme.text.primary }}>{k}:</strong> {v}
          </div>
        ))}
      </div>
    </div>
  )
}
