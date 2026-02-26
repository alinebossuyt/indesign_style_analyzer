// Similarity score between two styles (0-1)
export function similarityScore(styleA: any, styleB: any): number {
  const propsA = Object.keys(styleA.props || {})
  const propsB = Object.keys(styleB.props || {})
  const allKeys = new Set([...propsA, ...propsB])
  let matches = 0
  for (const key of allKeys) {
    if (styleA.props?.[key] === styleB.props?.[key]) matches++
  }
  return allKeys.size > 0 ? matches / allKeys.size : 1
}

// Create groups of similar styles (clusters)
export function createDuplicateGroups(styles: any[], threshold = 0.85) {
  const groups: any[] = []
  const assigned = new Set<string>()

  for (let i = 0; i < styles.length; i++) {
    if (assigned.has(styles[i].name)) continue

    const currentGroup = [styles[i].name]
    assigned.add(styles[i].name)

    for (let j = i + 1; j < styles.length; j++) {
      if (assigned.has(styles[j].name)) continue
      
      if (styles[i].type === styles[j].type) {
        const score = similarityScore(styles[i], styles[j])
        if (score >= threshold) {
          currentGroup.push(styles[j].name)
          assigned.add(styles[j].name)
        }
      }
    }

    if (currentGroup.length > 1) {
      const groupStyles = currentGroup.map(name => styles.find(s => s.name === name))
      const firstStyle = groupStyles[0]
      
      groups.push({
        groupId: `dup_${groups.length + 1}`,
        group: currentGroup,
        type: firstStyle.type,
        similarity: parseFloat(
          (currentGroup
            .map((_, i1) => Math.min(
              ...currentGroup
                .map((_, i2) => i1 !== i2 ? similarityScore(groupStyles[i1], groupStyles[i2]) : 1)
            ))
            .reduce((a, b) => a + b, 0) / currentGroup.length)
            .toFixed(2)
          ),
        differences: getDifferencesInGroup(groupStyles),
        recommendation: recommendReplacement(currentGroup),
        keepStyle: recommendReplacement(currentGroup),
        rationale: generateRationale(currentGroup, groupStyles),
      })
    }
  }

  return groups
}

// Get differences across multiple styles
function getDifferencesInGroup(styles: any[]): Record<string, any> {
  const allKeys = new Set<string>()
  styles.forEach(s => Object.keys(s.props || {}).forEach(k => allKeys.add(k)))

  const diffs: Record<string, any> = {}
  for (const key of allKeys) {
    const values = styles.map(s => s.props?.[key] || 'N/A')
    const uniqueValues = new Set(values)
    if (uniqueValues.size > 1) {
      diffs[key] = values
    }
  }
  return diffs
}

// Recommend which style to keep
function recommendReplacement(styleNames: string[]): string {
  // Prefer simpler names, shorter names
  return styleNames.sort((a, b) => a.length - b.length)[0]
}

// Generate human-readable rationale
function generateRationale(styleNames: string[], styles: any[]): string {
  const diffs = getDifferencesInGroup(styles)
  const diffKeys = Object.keys(diffs).slice(0, 2)
  if (diffKeys.length === 0) {
    return `${styleNames.join(', ')} are identical or nearly identical.`
  }
  return `Styles differ mainly in ${diffKeys.join(' and ')}. Consider consolidating.`
}

// Find near-duplicates (old function for backwards compatibility)
export function findDuplicates(styles: any[], threshold = 0.8) {
  const groups = createDuplicateGroups(styles, threshold)
  return groups.map(g => ({
    group: g.group,
    type: g.type,
    similarity: g.similarity,
    differences: g.differences
  }))
}

// Get property differences between two styles
export function getDifferences(propsA: Record<string, string>, propsB: Record<string, string>) {
  const diffs: Record<string, [string, string]> = {}
  const allKeys = new Set([...Object.keys(propsA), ...Object.keys(propsB)])
  for (const key of allKeys) {
    if (propsA[key] !== propsB[key]) {
      diffs[key] = [propsA[key] || 'N/A', propsB[key] || 'N/A']
    }
  }
  return diffs
}

// Group styles by font family
export function groupByFont(styles: any[]) {
  const groups: Record<string, any[]> = {}
  for (const style of styles) {
    const font = style.props?.Font || 'Unknown'
    if (!groups[font]) groups[font] = []
    groups[font].push(style)
  }
  return groups
}

// Build hierarchical folder tree from styles
export interface TreeNode {
  name: string
  children: TreeNode[]
  styles: any[]
}

export function buildFolderTree(styles: any[]): TreeNode {
  const root: TreeNode = { name: 'Root', children: [], styles: [] }
  const map = new Map<string, TreeNode>()
  map.set('', root)

  for (const style of styles) {
    const folder = style.folder || ''
    if (!map.has(folder)) {
      const parts = folder.split('/').filter(Boolean)
      let parent = root
      let currentPath = ''
      for (const part of parts) {
        currentPath = currentPath ? `${currentPath}/${part}` : part
        if (!map.has(currentPath)) {
          const node: TreeNode = { name: part, children: [], styles: [] }
          map.set(currentPath, node)
          parent.children.push(node)
        }
        parent = map.get(currentPath)!
      }
    }
    const node = map.get(folder) || root
    node.styles.push(style)
  }

  return root
}

// Parse font name and style from string like "Minion Pro\tRegular"
export function parseFont(fontRaw?: string) {
  if (!fontRaw) return { family: 'system-ui, sans-serif', style: '' }
  const parts = fontRaw.split('\t')
  return { family: parts[0], style: parts[1] || '' }
}

// Parse size from string like "12 pt"
export function parseSize(sizeRaw?: string): number {
  if (!sizeRaw) return 12
  const m = sizeRaw.match(/([0-9.]+)/)
  return m ? Number(m[1]) : 12
}
