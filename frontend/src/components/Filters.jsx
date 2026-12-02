export default function Filters({
  species,
  year,
  speciesOptions,
  yearOptions,
  onSpeciesChange,
  onYearChange,
}) {
  return (
    <section className="panel filters" aria-label="Data filters">
      <div className="filter-row">
        <label className="filter-field">
          <span>Species</span>
          <select
            value={species}
            onChange={(event) => onSpeciesChange(event.target.value)}
          >
            <option value="">All species</option>
            {speciesOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span>Year</span>
          <select
            value={year}
            onChange={(event) => onYearChange(event.target.value)}
          >
            <option value="">All years</option>
            {yearOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  )
}
