import { chartColors } from '../theme'
import { useC3 } from '../useC3'

export default function SuccessByWeaponScatterPlot({ data }) {
  const hasData = Boolean(data?.series?.length)
  const chartRef = useC3(hasData ? data : null, (chartData) => {
    const xs = {}
    const columns = []
    const colors = {}

    chartData.series.forEach((row, i) => {
      const xKey = `${row.weapon}_x`
      xs[row.weapon] = xKey
      columns.push([xKey, ...row.x])
      columns.push([row.weapon, ...row.y])
      colors[row.weapon] = chartColors[i % chartColors.length]
    })

    const chartConfig = {
      data: { xs, columns, type: 'line', colors },
      axis: {
        x: {
          label: { text: 'Effort days', position: 'outer-center' },
          tick: { fit: false },
        },
        y: {
          label: { text: 'Hunter success', position: 'outer-middle' },
          tick: {
            format(value) {
              return `${(Number(value) * 100).toFixed(0)}%`
            },
          },
          min: 0,
          max: 1,
          padding: { top: 0, bottom: 0 },
        },
      },
      tooltip: {
        format: {
          title(x) {
            return `${Number(x).toFixed(1)} effort days`
          },
          value(value) {
            return `${(Number(value) * 100).toFixed(1)}% success`
          },
        },
      },
      legend: { position: 'bottom' },
      point: { r: 3 },
    }
    console.log(chartConfig)
    return chartConfig
  })

  if (!hasData) {
    return <p className="muted">No success-by-weapon data for the current filters.</p>
  }

  return <div className="chart-wrap chart-wrap-line" ref={chartRef} />
}
