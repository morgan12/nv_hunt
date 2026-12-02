import { chartColors } from '../theme'
import { useC3 } from '../useC3'

export default function LineChart({
  data,
  yLabel,
  yColumn,
  xLabel = 'Year',
  formatY = (value) => Number(value).toLocaleString(),
  empty = 'No data for the current filters.',
}) {
  const hasData = Boolean(data?.years?.length && data?.series?.length)
  const chartRef = useC3(hasData ? data : null, (chartData) => {
    const columns = [
      ['year', ...chartData.years],
      ...chartData.series.map((row) => [row[yColumn], ...row.values]),
    ]
    const colors = Object.fromEntries(
      chartData.series.map((row, i) => [
        row[yColumn],
        chartColors[i % chartColors.length],
      ]),
    )

    return {
      data: { x: 'year', columns, type: 'line', colors },
      axis: {
        x: {
          type: 'category',
          label: { text: xLabel, position: 'outer-center' },
        },
        y: {
          label: { text: yLabel, position: 'outer-middle' },
          tick: { format: formatY },
          min: 0,
          padding: { bottom: 0 },
        },
      },
      grid: { y: { show: true } },
      tooltip: { format: { value: formatY } },
      legend: { position: 'bottom' },
      point: { r: 4 },
    }
  })

  if (!hasData) {
    return <p className="muted">{empty}</p>
  }

  return <div className="chart-wrap chart-wrap-line" ref={chartRef} />
}
