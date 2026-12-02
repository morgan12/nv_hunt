import { chartColors } from '../theme'
import { useC3 } from '../useC3'

export default function QuotaPieChart({ data }) {
  const hasData = Boolean(data?.length)
  const chartRef = useC3(hasData ? data : null, (rows) => ({
    data: {
      columns: rows.map((row) => [row.animal, row.quota]),
      type: 'pie',
      colors: Object.fromEntries(
        rows.map((row, i) => [row.animal, chartColors[i % chartColors.length]]),
      ),
    },
    pie: {
      label: {
        format(_value, ratio) {
          return `${(ratio * 100).toFixed(1)}%`
        },
      },
    },
    tooltip: {
      format: {
        value(value) {
          return `${Number(value).toLocaleString()} tags`
        },
      },
    },
    legend: { position: 'right' },
  }))

  if (!hasData) {
    return <p className="muted">No quota data for the current filters.</p>
  }

  return <div className="chart-wrap" ref={chartRef} />
}
