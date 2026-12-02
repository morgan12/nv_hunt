import { useEffect, useState } from 'react'
import {
  getFilterOptions,
  getHunts,
  getSuccessByWeapon,
  getPrecipitationData,
  getQuotasByAnimal,
  getQuotasByAnimalOverYears,
  getDrawRateByAnimalOverYears,
  getCoverData,
} from './api'
import Filters from './components/Filters'
import QuotaPieChart from './components/QuotaPieChart'
import LineChart from './components/LineChart'
import SuccessByWeaponScatterPlot from './components/SuccessByWeaponScatterPlot'
import HuntsTable from './components/HuntsTable'
import './App.css'

function percent(value) {
  return `${(Number(value) * 100).toFixed(1)}%`
}

function App() {
  const [quotaData, setQuotaData] = useState([])
  const [quotaTrend, setQuotaTrend] = useState({ years: [], series: [] })
  const [drawRateTrend, setDrawRateTrend] = useState({ years: [], series: [] })
  const [hunts, setHunts] = useState([])
  const [successByWeapon, setSuccessByWeapon] = useState({ series: [] })
  const [precipitationData, setPrecipitationData] = useState({ years: [], series: [] })
  const [coverData, setCoverData] = useState({ years: [], series: [] })
  const [speciesOptions, setSpeciesOptions] = useState([])
  const [yearOptions, setYearOptions] = useState([])
  const [species, setSpecies] = useState('')
  const [year, setYear] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getFilterOptions()
      .then((options) => {
        setSpeciesOptions(options.species || [])
        setYearOptions(options.years || [])
      })
      .catch((err) => setError(err.message || 'Failed to load filters'))
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    const filters = { species, year }
    Promise.all([
      getQuotasByAnimal(filters),
      getQuotasByAnimalOverYears(filters),
      getDrawRateByAnimalOverYears(filters),
      getHunts(filters),
      getSuccessByWeapon(filters),
      getPrecipitationData(filters),
      getCoverData(filters)
    ])
      .then(([quotas, trend, drawTrend, tableRows, weaponSuccess, precipitationData, coverData]) => {
        if (cancelled) return
        setQuotaData(quotas)
        setQuotaTrend(trend)
        setDrawRateTrend(drawTrend)
        setHunts(tableRows)
        setSuccessByWeapon(weaponSuccess)
        setPrecipitationData(precipitationData)
        setCoverData(coverData)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load data')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [species, year])

  const totalQuota = quotaData.reduce((sum, row) => sum + (row.quota || 0), 0)

  return (
    <div className="app">
      <header className="hero theme-hero-surface">
        <p className="eyebrow">Nevada hunt stats</p>
        <h1>HuntNV Explorer</h1>
        <p className="lede">
          Quotas and draw stats from the HuntNV feature table, summarized with
          pandas and charted with C3.
        </p>
      </header>

      <main>
        <Filters
          species={species}
          year={year}
          speciesOptions={speciesOptions}
          yearOptions={yearOptions}
          onSpeciesChange={setSpecies}
          onYearChange={setYear}
        />

        {loading && <p className="status">Loading data…</p>}
        {error && (
          <p className="status error">
            {error}. Make sure the API is running on port 5000.
          </p>
        )}

        {!loading && !error && (
          <>
            <section className="panel">
              <div className="panel-heading">
                <h2>Quota by animal</h2>
                <p>
                  Sum of hunt quotas across all units and weapon classes.
                  Total tags: {totalQuota.toLocaleString()}.
                </p>
              </div>
              <QuotaPieChart data={quotaData} />
            </section>

            <section className="panel">
              <div className="panel-heading">
                <h2>Quota over years</h2>
                <p>
                  Total quota tags by year for each animal, summed across all
                  units. Species filter applies; year filter does not.
                </p>
              </div>
              <LineChart
                data={quotaTrend}
                yLabel="Total quota"
                yColumn="animal"
                empty="No yearly quota data for the current filters."
              />
            </section>

            <section className="panel">
              <div className="panel-heading">
                <h2>Draw rate over years</h2>
                <p>
                  Average draw rate by year for each animal. Species filter
                  applies; year filter does not.
                </p>
              </div>
              <LineChart
                data={drawRateTrend}
                yLabel="Avg draw rate"
                yColumn="animal"
                formatY={percent}
                empty="No yearly draw-rate data for the current filters."
              />
            </section>

            <section className="panel">
              <div className="panel-heading">
                <h2>Success by weapon</h2>
                <p>
                  Each point is a hunt: effort days vs hunter success, colored
                  by weapon class.
                </p>
              </div>
              <LineChart
                data={successByWeapon}
                yLabel="Avg hunter success"
                yColumn="weapon"
                formatY={percent}
                empty="No yearly hunter success data for the current filters." />
            </section>
            <section className="panel">
              <div className="panel-heading">
                <h2>Precipitation</h2>
                <p>
                  Average monthly precipitation by hunt unit.
                </p>
              </div>
              <LineChart
                data={precipitationData}
                yLabel="Precipitation (mm)"
                yColumn="unit"
                xLabel="Month-Year"
                empty="No precipitation data for the current filters." />
            </section>
            <section className="panel">
              <div className="panel-heading">
                <h2>Cover</h2>
                <p>
                  Cover by year.
                </p>
              </div>
              <LineChart
                data={coverData}
                yLabel="Cover %"
                yColumn="cover"
                xLabel="Year"
                empty="No cover data for the current filters." />
            </section>
            <section className="panel">
              <div className="panel-heading">
                <h2>Hunt records</h2>
                <p>{hunts.length.toLocaleString()} rows matching the current filters.</p>
              </div>
              <HuntsTable rows={hunts} />
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default App
