import { motion } from 'motion/react'

export interface TrendPoint {
  label: string
  value: number
}

const WIDTH = 560
const HEIGHT = 230
const PAD = { left: 36, right: 14, top: 16, bottom: 30 }
const TARGET_PERCENT = 80
const GRID_LINES = [0, 25, 50, 75, 100]

interface TrendChartProps {
  points: TrendPoint[]
}

export function TrendChart({ points }: TrendChartProps) {
  const innerWidth = WIDTH - PAD.left - PAD.right
  const innerHeight = HEIGHT - PAD.top - PAD.bottom
  const toX = (index: number) =>
    points.length > 1 ? PAD.left + (index * innerWidth) / (points.length - 1) : PAD.left + innerWidth / 2
  const toY = (value: number) => PAD.top + ((100 - value) * innerHeight) / 100

  const coords = points.map((point, index) => ({ ...point, x: toX(index), y: toY(point.value) }))
  const baseline = toY(0)
  const linePath = coords.map((coord, index) => `${index === 0 ? 'M' : 'L'}${coord.x} ${coord.y}`).join(' ')
  const first = coords[0]
  const last = coords[coords.length - 1]
  const areaPath = `${linePath} L${last.x} ${baseline} L${first.x} ${baseline} Z`

  return (
    <svg className="trend" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Grafik capaian pelayanan per bulan">
      {GRID_LINES.map(value => (
        <g key={value}>
          <line className="grid-line" x1={PAD.left} x2={WIDTH - PAD.right} y1={toY(value)} y2={toY(value)} />
          <text x={PAD.left - 6} y={toY(value) + 4} textAnchor="end">
            {value}%
          </text>
        </g>
      ))}
      <line
        className="target-line"
        x1={PAD.left}
        x2={WIDTH - PAD.right}
        y1={toY(TARGET_PERCENT)}
        y2={toY(TARGET_PERCENT)}
      />
      <text className="target-text" x={WIDTH - PAD.right} y={toY(TARGET_PERCENT) - 6} textAnchor="end">
        Target 80%
      </text>
      <motion.path
        className="trend-area"
        d={areaPath}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.6 }}
      />
      <motion.path
        className="trend-line"
        d={linePath}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      />
      {coords.map((coord, index) => (
        <motion.g
          key={`${coord.label}-${index}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 + index * 0.1 }}
        >
          <circle className="trend-dot" cx={coord.x} cy={coord.y} r={5} />
          <text className="trend-value" x={coord.x} y={coord.y - 11} textAnchor="middle">
            {coord.value}%
          </text>
          <text x={coord.x} y={HEIGHT - 8} textAnchor="middle">
            {coord.label}
          </text>
        </motion.g>
      ))}
    </svg>
  )
}
