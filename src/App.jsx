import { useMemo, useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Sector } from 'recharts'
import logo from './assets/LogoSmartInvest.png'

// ─── Config ────────────────────────────────────────────────────────────────

const SECTION_META = {
  index:  { label: 'Index Fund', icon: '📈', colorKey: 'index',  optional: false },
  stock:  { label: 'Stock',      icon: '💹', colorKey: 'stock',  optional: false },
  saving: { label: 'Saving',     icon: '🏦', colorKey: 'saving', optional: true },
  gold:   { label: 'Gold',       icon: '🥇', colorKey: 'gold',   optional: true  },
}

const SECTION_ORDER = ['index', 'stock', 'saving', 'gold']

const COLORS = {
  index:  { bg: 'bg-violet-50',  border: 'border-violet-200', header: 'bg-violet-100', text: 'text-violet-700', bar: 'bg-violet-400', dot: 'bg-violet-400', accent: 'bg-violet-500', inputBorder: 'focus:border-violet-400', btnBg: 'bg-violet-100 hover:bg-violet-200 text-violet-700', hex: '#a78bfa' },
  stock:  { bg: 'bg-sky-50',     border: 'border-sky-200',    header: 'bg-sky-100',    text: 'text-sky-700',    bar: 'bg-sky-400',    dot: 'bg-sky-400',    accent: 'bg-sky-500',    inputBorder: 'focus:border-sky-400',    btnBg: 'bg-sky-100 hover:bg-sky-200 text-sky-700',    hex: '#38bdf8' },
  saving: { bg: 'bg-emerald-50', border: 'border-emerald-200',header: 'bg-emerald-100',text: 'text-emerald-700',bar: 'bg-emerald-400',dot: 'bg-emerald-400',accent: 'bg-emerald-500',inputBorder: 'focus:border-emerald-400',btnBg: 'bg-emerald-100 hover:bg-emerald-200 text-emerald-700', hex: '#34d399' },
  gold:   { bg: 'bg-yellow-50',  border: 'border-yellow-200', header: 'bg-yellow-100', text: 'text-yellow-700', bar: 'bg-yellow-400', dot: 'bg-yellow-400', accent: 'bg-yellow-500', inputBorder: 'focus:border-yellow-400', btnBg: 'bg-yellow-100 hover:bg-yellow-200 text-yellow-700', hex: '#fbbf24' },
}

const ITEM_COLORS_HEX = ['#a78bfa','#38bdf8','#34d399','#fbbf24','#fb7185','#fb923c','#f472b6','#2dd4bf','#818cf8']

const ITEM_COLORS = [
  'bg-violet-400','bg-sky-400','bg-emerald-400','bg-yellow-400',
  'bg-rose-400','bg-orange-400','bg-pink-400','bg-teal-400','bg-indigo-400',
]

// ─── Default Data ───────────────────────────────────────────────────────────

const makeItem = (id, name, weight, colorIdx = 0) => ({ id, name, weight, colorIdx })

const defaultSections = {
  index:  { enabled: true,  items: [makeItem('idx-1', 'S&P 500', 25, 0), makeItem('idx-2', 'Nasdaq 100', 15, 1)] },
  stock:  { enabled: true,  items: [makeItem('stk-1', 'AAPL', 20, 2), makeItem('stk-2', 'NVDA', 20, 3)] },
  saving: { enabled: true,  items: [] },
  gold:   { enabled: false, items: [] },
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatCurrency(v) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v)
}

function uid() { return `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }

// ─── Pie Chart ───────────────────────────────────────────────────────────────

const renderActiveShape = (props) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent } = props
  return (
    <g>
      <text x={cx} y={cy - 10} textAnchor="middle" fill="#1e293b" style={{ fontSize: 13, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>
        {payload.name}
      </text>
      <text x={cx} y={cy + 10} textAnchor="middle" fill="#64748b" style={{ fontSize: 12, fontFamily: "'DM Mono', monospace" }}>
        {payload.weight}%
      </text>
      <text x={cx} y={cy + 28} textAnchor="middle" fill="#94a3b8" style={{ fontSize: 11, fontFamily: "'DM Sans', sans-serif" }}>
        {formatCurrency(payload.amount)}
      </text>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius + 6} startAngle={startAngle} endAngle={endAngle} fill={fill} />
      <Sector cx={cx} cy={cy} innerRadius={outerRadius + 10} outerRadius={outerRadius + 13} startAngle={startAngle} endAngle={endAngle} fill={fill} opacity={0.4} />
    </g>
  )
}

function PortfolioPieChart({ allItems, parsedBalance, totalWeight }) {
  const [activeIndex, setActiveIndex] = useState(null)

  const pieData = allItems
    .filter(item => item.weight > 0)
    .map(item => ({
      name: item.name,
      value: item.weight,
      weight: item.weight,
      amount: parsedBalance > 0 ? (parsedBalance * item.weight) / 100 : 0,
      color: ITEM_COLORS_HEX[item.colorIdx % ITEM_COLORS_HEX.length],
      colorKey: item.colorKey,
    }))

  // Add unallocated slice if under 100%
  const remainder = Math.max(0, 100 - totalWeight)
  if (remainder > 0) {
    pieData.push({
      name: 'Unallocated',
      value: remainder,
      weight: remainder,
      amount: parsedBalance > 0 ? (parsedBalance * remainder) / 100 : 0,
      color: '#e2e8f0',
      colorKey: null,
    })
  }

  if (pieData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-52 text-slate-300">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="28" stroke="#e2e8f0" strokeWidth="8" strokeDasharray="44 44" />
        </svg>
        <p className="text-xs mt-3 text-slate-400">Add items with % to see chart</p>
      </div>
    )
  }

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            activeIndex={activeIndex}
            activeShape={renderActiveShape}
            data={pieData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={85}
            dataKey="value"
            onMouseEnter={(_, index) => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
            strokeWidth={2}
            stroke="#fff"
          >
            {pieData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-3 gap-y-1.5 px-2 pb-2 justify-center">
        {pieData.filter(d => d.colorKey !== null).map((entry, i) => (
          <div
            key={i}
            className="flex items-center gap-1.5 cursor-pointer group"
            onMouseEnter={() => {
              const idx = pieData.findIndex(d => d.name === entry.name)
              setActiveIndex(idx)
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
            <span className="text-xs text-slate-500 group-hover:text-slate-800 transition-colors">{entry.name}</span>
            <span className="text-xs font-semibold text-slate-700" style={{ fontFamily: "'DM Mono', monospace" }}>{entry.weight}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function ProgressBar({ sections }) {
  const allItems = SECTION_ORDER.flatMap(sk =>
    sections[sk].enabled ? sections[sk].items.map(it => ({ ...it, colorKey: sk })) : []
  )
  const total = allItems.reduce((s, i) => s + i.weight, 0)
  return (
    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
      {allItems.map(item => {
        const pct = total > 0 ? (item.weight / Math.max(total, 100)) * 100 : 0
        return <div key={item.id} className={`${COLORS[item.colorKey].bar} transition-all duration-300`} style={{ width: `${pct}%` }} />
      })}
    </div>
  )
}

function ItemRow({ item, colorKey, parsedBalance, onWeightChange, onRemove, inputDraft, onDraftChange, onDraftBlur }) {
  const c = COLORS[colorKey]
  const amount = parsedBalance > 0 ? (parsedBalance * item.weight) / 100 : 0
  const dotColor = ITEM_COLORS[item.colorIdx % ITEM_COLORS.length]

  return (
    <div className="fade-in flex flex-col gap-2 rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${dotColor}`} />
          <span className="text-sm font-medium text-slate-700 truncate">{item.name}</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className={`flex items-center gap-0.5 ${c.text}`}>
            <input
              type="number" min="0" max="100"
              value={inputDraft !== undefined ? inputDraft : item.weight}
              onChange={e => onDraftChange(e.target.value)}
              onBlur={onDraftBlur}
              onFocus={e => e.target.select()}
              className="w-12 text-right text-sm font-bold bg-transparent border-b-2 outline-none transition-colors border-current/20 focus:border-current"
              style={{ fontFamily: "'DM Mono', monospace" }}
            />
            <span className="text-sm font-bold">%</span>
          </div>
          <span className="text-xs text-slate-400 w-16 text-right">{formatCurrency(amount)}</span>
          <button
            onClick={onRemove}
            className="ml-1 w-5 h-5 flex items-center justify-center rounded-full text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-colors text-xs"
          >✕</button>
        </div>
      </div>
      <div className={c.text}>
        <input
          type="range" min="0" max="100" step="1"
          value={item.weight}
          onChange={e => onWeightChange(Number(e.target.value))}
          className="w-full"
          style={{ accentColor: 'currentColor' }}
        />
      </div>
    </div>
  )
}

function AddItemInline({ colorKey, onAdd }) {
  const [name, setName] = useState('')
  const [open, setOpen] = useState(false)
  const c = COLORS[colorKey]

  const submit = () => {
    const n = name.trim()
    if (!n) return
    onAdd(n)
    setName('')
    setOpen(false)
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className={`mt-1 w-full flex items-center justify-center gap-1.5 rounded-xl border-2 border-dashed py-2 text-sm font-medium transition-all ${c.border} ${c.text} opacity-60 hover:opacity-100`}
      >
        <span className="text-base leading-none">+</span>
        <span>Add item</span>
      </button>
    )
  }

  return (
    <div className={`mt-1 flex gap-2 rounded-xl border-2 ${c.border} p-2 ${c.bg}`}>
      <input
        autoFocus
        value={name}
        onChange={e => setName(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') submit(); if (e.key === 'Escape') setOpen(false) }}
        placeholder="e.g. TSLA, S&P 500, Bonds…"
        className={`flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none transition-all`}
      />
      <button onClick={submit} className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${c.btnBg}`}>Add</button>
      <button onClick={() => setOpen(false)} className="rounded-lg px-2 py-1.5 text-sm text-slate-400 hover:text-slate-600">✕</button>
    </div>
  )
}

// ─── Portfolio hook ───────────────────────────────────────────────────────

function usePortfolioState(initialBalance = '10000') {
  const [balance, setBalance] = useState(initialBalance)
  const [sections, setSections] = useState(defaultSections)
  const [inputDrafts, setInputDrafts] = useState({})
  const [colorCounter, setColorCounter] = useState(5)

  const parsedBalance = useMemo(() => Number(balance.replace(/,/g, '')) || 0, [balance])

  const allItems = useMemo(() =>
    SECTION_ORDER.flatMap(sectionKey =>
      sections[sectionKey].enabled ? sections[sectionKey].items.map(item => ({ ...item, colorKey: sectionKey })) : []
    ),
    [sections],
  )

  const totalWeight = useMemo(() => allItems.reduce((sum, item) => sum + item.weight, 0), [allItems])
  const isOver = totalWeight > 100
  const remainder = Math.max(0, 100 - totalWeight)

  const sectionTotals = useMemo(
    () => Object.fromEntries(
      SECTION_ORDER.map((sectionKey) => [
        sectionKey,
        sections[sectionKey].items.reduce((sum, item) => sum + item.weight, 0),
      ]),
    ),
    [sections],
  )

  const updateItemWeight = (sectionKey, itemId, value) => {
    const weight = Math.min(100, Math.max(0, Number(value) || 0))
    setSections((prev) => ({
      ...prev,
      [sectionKey]: {
        ...prev[sectionKey],
        items: prev[sectionKey].items.map((item) =>
          item.id === itemId ? { ...item, weight } : item
        ),
      },
    }))
  }

  const removeItem = (sectionKey, itemId) => {
    setSections((prev) => ({
      ...prev,
      [sectionKey]: {
        ...prev[sectionKey],
        items: prev[sectionKey].items.filter((item) => item.id !== itemId),
      },
    }))
  }

  const addItem = (sectionKey, name) => {
    const index = colorCounter % ITEM_COLORS.length
    setColorCounter((count) => count + 1)
    setSections((prev) => ({
      ...prev,
      [sectionKey]: {
        ...prev[sectionKey],
        items: [...prev[sectionKey].items, makeItem(uid(), name, 0, index)],
      },
    }))
  }

  const toggleSection = (sectionKey) => {
    setSections((prev) => ({
      ...prev,
      [sectionKey]: {
        ...prev[sectionKey],
        enabled: !prev[sectionKey].enabled,
      },
    }))
  }

  const handleBalanceChange = (raw) => {
    setBalance(raw.replace(/[^0-9.]/g, ''))
  }

  const handleDraftChange = (itemId, sectionKey, raw) => {
    setInputDrafts((drafts) => ({ ...drafts, [itemId]: raw }))
    const numberValue = parseInt(raw, 10)
    if (!Number.isNaN(numberValue)) {
      updateItemWeight(sectionKey, itemId, numberValue)
    }
  }

  const handleDraftBlur = (itemId) => {
    setInputDrafts((drafts) => {
      const clean = { ...drafts }
      delete clean[itemId]
      return clean
    })
  }

  return {
    balance, parsedBalance, sections, inputDrafts, totalWeight, isOver, remainder,
    sectionTotals, allItems, handleBalanceChange, updateItemWeight, removeItem,
    addItem, toggleSection, handleDraftChange, handleDraftBlur,
  }
}

// ─── Main App ───────────────────────────────────────────────────────────────

export default function App() {
  const [summaryTab, setSummaryTab] = useState('chart') // 'chart' | 'list'
  const isDark = false
  const rootThemeClasses = 'min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 text-slate-900'
  const cardThemeClasses = 'bg-white ring-slate-200 text-slate-900'

  const {
    balance, parsedBalance, sections, inputDrafts, totalWeight, isOver, remainder,
    sectionTotals, allItems, handleBalanceChange, updateItemWeight, removeItem,
    addItem, toggleSection, handleDraftChange, handleDraftBlur,
  } = usePortfolioState('10000')

  return (
    <div style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }} className={rootThemeClasses + ' p-4 sm:p-8'}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        input[type=range]{-webkit-appearance:none;appearance:none;height:5px;border-radius:99px;outline:none;cursor:pointer;}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:white;border:2px solid currentColor;box-shadow:0 1px 4px rgba(0,0,0,0.15);cursor:pointer;}
        .fade-in{animation:fadeIn 0.25s ease;}
        @keyframes fadeIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
        .section-card{transition:box-shadow 0.2s;}
        .section-card:hover{box-shadow:0 4px 24px rgba(0,0,0,0.07);}
        input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{opacity:0;}
      `}</style>

      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <img src={logo} alt="SmartInvest" className="w-50 h-10 rounded-md object-contain" />
              <h1 style={{ fontWeight: 700, letterSpacing: '-0.5px' }} className="text-2xl">SmartInvest</h1>
            </div>
            <p className={`text-sm ${isDark ? 'text-slate-200' : 'text-slate-500'}`}>Build your portfolio section by section</p>
          </div>
          <div className="flex items-center gap-2">
            <div className={`text-sm font-semibold px-3 py-1.5 rounded-full ${isOver ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-700'}`}>
              {isOver ? `⚠ ${totalWeight}% over` : `✓ ${totalWeight}% allocated`}
            </div>
          </div>
        </div>

        {/* Balance card */}
        <div className={`mb-6 rounded-2xl p-5 shadow-sm ring-1 ${cardThemeClasses}`}>
          <label className={`mb-2 block text-xs font-semibold uppercase tracking-widest ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>Your Balance</label>
          <div className="flex flex-wrap items-end gap-4">
            <div className="relative flex-1 min-w-48">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-slate-400">$</span>
              <input
                type="text"
                value={balance}
                onChange={(e) => handleBalanceChange(e.target.value)}
                placeholder="10,000"
                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 pl-9 pr-4 py-3 text-2xl font-bold text-slate-900 outline-none focus:border-violet-400 focus:bg-white transition-all"
              />
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400 mb-0.5">Unallocated</p>
              <p className={`text-xl font-bold ${isOver ? 'text-rose-500' : 'text-slate-700'}`}>
                {isOver ? '—' : formatCurrency((parsedBalance * remainder) / 100)}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-400 mb-1.5">
              <span>Portfolio allocation</span>
              <span>{totalWeight}% / 100%</span>
            </div>
            <ProgressBar sections={sections} />
            <div className="flex gap-3 flex-wrap mt-2">
              {SECTION_ORDER.filter((sk) => sections[sk].enabled).map((sk) => {
                const color = COLORS[sk]
                const meta = SECTION_META[sk]
                return (
                  <div key={sk} className="flex items-center gap-1 text-xs text-slate-500">
                    <span className={`w-2 h-2 rounded-full ${color.dot}`} />
                    {meta.label} {sectionTotals[sk]}%
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid gap-5 lg:grid-cols-5">

          {/* Left: Sections */}
          <div className="lg:col-span-3 space-y-4">
            {SECTION_ORDER.map((sectionKey) => {
              const meta = SECTION_META[sectionKey]
              const section = sections[sectionKey]
              const color = COLORS[sectionKey]
              const sectionTotal = sectionTotals[sectionKey]
              const sectionAmount = parsedBalance > 0 ? (parsedBalance * sectionTotal) / 100 : 0

              return (
                <div key={sectionKey} className={`section-card rounded-2xl border-2 overflow-hidden ${section.enabled ? color.border : 'border-slate-200'}`}>
                  <div className={`flex items-center justify-between px-4 py-3 ${section.enabled ? color.header : 'bg-slate-50'}`}>
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg">{meta.icon}</span>
                      <div>
                        <h3 className={`text-sm font-bold ${section.enabled ? color.text : 'text-slate-400'}`}>{meta.label}</h3>
                        {section.enabled && (
                          <p className="text-xs text-slate-500">
                            {section.items.length} item{section.items.length !== 1 ? 's' : ''} · {sectionTotal}% · {formatCurrency(sectionAmount)}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {meta.optional ? (
                        <button
                          onClick={() => toggleSection(sectionKey)}
                          className={`text-xs font-semibold px-3 py-1 rounded-full transition-all ${
                            section.enabled ? `${color.btnBg}` : 'bg-slate-200 text-slate-500 hover:bg-slate-300'
                          }`}
                        >
                          {section.enabled ? '✓ On' : '+ Enable'}
                        </button>
                      ) : (
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${color.header} ${color.text}`}>Core</span>
                      )}
                    </div>
                  </div>

                  {section.enabled && (
                    <div className={`px-4 pt-3 pb-4 ${color.bg} space-y-2`}>
                      {section.items.length === 0 && (
                        <p className="text-xs text-slate-400 text-center py-2">No items yet — add one below ↓</p>
                      )}
                      {section.items.map((item) => (
                        <ItemRow
                          key={item.id}
                          item={item}
                          colorKey={sectionKey}
                          parsedBalance={parsedBalance}
                          onWeightChange={(val) => updateItemWeight(sectionKey, item.id, val)}
                          onRemove={() => removeItem(sectionKey, item.id)}
                          inputDraft={inputDrafts[item.id]}
                          onDraftChange={(raw) => handleDraftChange(item.id, sectionKey, raw)}
                          onDraftBlur={() => handleDraftBlur(item.id)}
                        />
                      ))}
                      <AddItemInline colorKey={sectionKey} onAdd={(name) => addItem(sectionKey, name)} />
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Right: Summary */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-3">
            <h2 className={`text-xs font-semibold uppercase tracking-widest ${isDark ? 'text-slate-100' : 'text-slate-400'}`}>Summary</h2>
            {/* Tab toggle */}
            <div className={`flex items-center gap-0.5 rounded-lg p-0.5 ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
              <button
                onClick={() => setSummaryTab('chart')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${summaryTab === 'chart'
                  ? `${isDark ? 'bg-slate-600 text-white' : 'bg-white text-slate-800 shadow-sm'}`
                  : `${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-400 hover:text-slate-600'}`}` }
                >
                  🥧 Chart
                </button>
                <button
                  onClick={() => setSummaryTab('list')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${summaryTab === 'list'
                    ? `${isDark ? 'bg-slate-600 text-white' : 'bg-white text-slate-800 shadow-sm'}`
                    : `${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-400 hover:text-slate-600'}`}`}
                >
                  📋 List
                </button>
              </div>
            </div>

            <div className={`rounded-2xl shadow-sm overflow-hidden ${cardThemeClasses} ${isDark ? 'ring-slate-700 text-slate-100' : 'ring-slate-100 text-slate-900'}`}>

              {summaryTab === 'chart' ? (
                /* ── Pie chart view ── */
                <div className="p-4">
                  <PortfolioPieChart allItems={allItems} parsedBalance={parsedBalance} totalWeight={totalWeight} />

                  {/* Section breakdown below chart */}
                  {SECTION_ORDER.filter(sk => sections[sk].enabled && sectionTotals[sk] > 0).length > 0 && (
                    <div className="mt-2 border-t border-slate-100 pt-3 space-y-1.5">
                      {SECTION_ORDER.filter(sk => sections[sk].enabled && sectionTotals[sk] > 0).map(sk => {
                        const color = COLORS[sk]
                        const meta = SECTION_META[sk]
                        const total = sectionTotals[sk]
                        const amount = parsedBalance > 0 ? (parsedBalance * total) / 100 : 0
                        return (
                          <div key={sk} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className={`w-2.5 h-2.5 rounded-full ${color.dot}`} />
                              <span className={`text-xs ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>{meta.icon} {meta.label}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className={`w-20 h-1.5 rounded-full ${isDark ? 'bg-slate-700' : 'bg-slate-100'} overflow-hidden`}>
                                <div className={`h-full ${color.bar} rounded-full`} style={{ width: `${total}%` }} />
                              </div>
                              <span className={`text-xs font-semibold ${isDark ? 'text-slate-100' : 'text-slate-700'} w-8 text-right`} style={{ fontFamily: "'DM Mono', monospace" }}>{total}%</span>
                              <span className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-400'} w-16 text-right`}>{formatCurrency(amount)}</span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              ) : (
                /* ── List view (original) ── */
                <>
                  {SECTION_ORDER.filter((sk) => sections[sk].enabled && sections[sk].items.length > 0).map((sectionKey, idx, arr) => {
                    const color = COLORS[sectionKey]
                    const meta = SECTION_META[sectionKey]
                    const section = sections[sectionKey]
                    const sectionTotal = sectionTotals[sectionKey]
                    const sectionAmount = parsedBalance > 0 ? (parsedBalance * sectionTotal) / 100 : 0

                    return (
                      <div key={sectionKey} className={idx < arr.length - 1 ? 'border-b border-slate-100' : ''}>
                        <div className={`flex items-center justify-between px-4 py-2.5 ${color.header}`}>
                          <div className="flex items-center gap-2">
                            <span>{meta.icon}</span>
                            <span className={`text-xs font-bold uppercase tracking-wide ${color.text}`}>{meta.label}</span>
                          </div>
                          <div className="text-right">
                            <span className={`text-sm font-bold ${color.text}`}>{sectionTotal}%</span>
                            <span className="text-xs text-slate-500 ml-2">{formatCurrency(sectionAmount)}</span>
                          </div>
                        </div>
                        {section.items.map((item) => {
                          const amount = parsedBalance > 0 ? (parsedBalance * item.weight) / 100 : 0
                          return (
                            <div key={item.id} className={`flex items-center justify-between px-4 py-2 border-t ${isDark ? 'border-slate-700' : 'border-slate-50'}`}>
                              <div className="flex items-center gap-2">
                                <span className={`w-1.5 h-1.5 rounded-full ${ITEM_COLORS[item.colorIdx % ITEM_COLORS.length]}`} />
                                <span className={`text-xs ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>{item.name}</span>
                              </div>
                              <div className="text-right">
                                <span className={`text-xs font-semibold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{formatCurrency(amount)}</span>
                                <span className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-400'} ml-1.5`}>{item.weight}%</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  })}
                  {allItems.length === 0 && (
                    <div className="px-4 py-8 text-center text-sm text-slate-400">Add items to see your summary</div>
                  )}
                </>
              )}

              <div className={`px-4 py-3 ${isDark ? 'bg-slate-900 border-t border-slate-700' : 'bg-slate-50 border-t border-slate-200'}`}>
                <div className="flex justify-between items-center">
                  <span className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-slate-200' : 'text-slate-500'}`}>Total</span>
                  <div className="text-right">
                    <span className={`text-base font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{formatCurrency(parsedBalance)}</span>
                    <span className={`text-xs ml-2 ${isDark ? 'text-slate-300' : 'text-slate-400'}`}>{totalWeight}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className={`rounded-2xl p-4 shadow-sm ring-1 ${cardThemeClasses}`}>
                <p className={`text-xs mb-1 ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>Remaining</p>
                <p className={`text-xl font-bold ${isOver ? 'text-rose-500' : (isDark ? 'text-slate-200' : 'text-slate-800')}`}>{remainder}%</p>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>{isOver ? 'Over limit' : formatCurrency((parsedBalance * remainder) / 100)}</p>
              </div>
              <div className={`rounded-2xl p-4 shadow-sm ring-1 ${isOver ? (isDark ? 'bg-rose-900 ring-rose-700' : 'bg-rose-50 ring-rose-100') : (isDark ? 'bg-emerald-900 ring-emerald-700' : 'bg-emerald-50 ring-emerald-100')}`}>
                <p className={`text-xs mb-1 ${isOver ? 'text-rose-400' : 'text-emerald-600'}`}>Status</p>
                <p className={`text-xl font-bold ${isOver ? 'text-rose-600' : 'text-emerald-700'}`}>{isOver ? '⚠ Over' : '✓ Good'}</p>
                <p className={`text-xs mt-0.5 ${isOver ? 'text-rose-400' : 'text-emerald-500'}`}>{isOver ? `By ${totalWeight - 100}%` : 'All set'}</p>
              </div>
            </div>
            {isOver && (
              <div className="mt-3 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-600">
                ⚠ Total exceeds 100%. Reduce percentages to stay within budget.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}