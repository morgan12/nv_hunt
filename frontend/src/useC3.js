import { useEffect, useRef } from 'react'
import c3 from 'c3'
import 'c3/c3.css'
import { chartColors } from './theme'

// Shared C3 setup: create a chart when `data` changes, tear it down on unmount.
export function useC3(data, makeConfig) {
  const chartRef = useRef(null)

  useEffect(() => {
    if (!chartRef.current || !data) {
      return undefined
    }

    const chart = c3.generate({
      bindto: chartRef.current,
      color: { pattern: chartColors },
      ...makeConfig(data),
    })

    return () => chart.destroy()
    // Only rebuild when the dataset changes, not when makeConfig is a new function.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  return chartRef
}
