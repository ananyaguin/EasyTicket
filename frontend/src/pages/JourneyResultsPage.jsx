import { SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import JourneyCard from '../components/JourneyCard'
import SampleNotice from '../components/SampleNotice'
import SearchPanel from '../components/SearchPanel'
import Select from '../components/Select'
import { departureWindowFor, departureWindows, travelClasses } from '../data/options'
import { filterJourneys, sampleJourneys, sortJourneys } from '../data/sample'

function readDraft(params) {
  return {
    from: params.get('from') || '',
    to: params.get('to') || '',
    date: params.get('date') || '',
    travelClass: params.get('class') || '',
    passengers: params.get('passengers') || '1',
  }
}

function filtersFor(key) {
  const draft = readDraft(new URLSearchParams(key))
  return {
    key,
    draft,
    classes: draft.travelClass ? [draft.travelClass] : [],
    windows: [],
    train: '',
  }
}

export default function JourneyResultsPage() {
  const [params, setParams] = useSearchParams()
  const searchKey = params.toString()
  const committed = readDraft(params)
  const [filters, setFilters] = useState(() => filtersFor(searchKey))
  const [sort, setSort] = useState('departure')
  const [showFilters, setShowFilters] = useState(false)
  const current = filters.key === searchKey ? filters : filtersFor(searchKey)
  if (filters.key !== searchKey) setFilters(current)
  const { draft, classes, windows, train } = current

  let results = filterJourneys(sampleJourneys, committed)
  if (classes.length) results = results.filter((journey) => classes.includes(journey.travelClass))
  if (windows.length) results = results.filter((journey) => windows.includes(departureWindowFor(journey.depart)))
  const trainQuery = train.trim().toLowerCase()
  if (trainQuery) {
    results = results.filter((journey) => journey.trainName.toLowerCase().includes(trainQuery) || journey.trainNumber.includes(trainQuery))
  }
  results = sortJourneys(results, sort)

  function commitSearch(event) {
    event.preventDefault()
    const next = new URLSearchParams()
    if (draft.from.trim()) next.set('from', draft.from.trim())
    if (draft.to.trim()) next.set('to', draft.to.trim())
    if (draft.date) next.set('date', draft.date)
    if (draft.travelClass) next.set('class', draft.travelClass)
    if (draft.passengers) next.set('passengers', draft.passengers)
    setParams(next)
  }

  function toggle(field, value) {
    setFilters((form) => ({
      ...form,
      [field]: form[field].includes(value) ? form[field].filter((item) => item !== value) : [...form[field], value],
    }))
  }

  function resetFilters() {
    setFilters((form) => ({
      ...form,
      classes: committed.travelClass ? [committed.travelClass] : [],
      windows: [],
      train: '',
    }))
    setSort('departure')
  }

  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5">
          <SearchPanel
            values={draft}
            onChange={(name, value) => setFilters((form) => ({ ...form, draft: { ...form.draft, [name]: value } }))}
            onSubmit={commitSearch}
          />
        </div>
      </section>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-line bg-white p-4 shadow-card lg:sticky lg:top-20">
          <button type="button" className="flex h-11 w-full items-center justify-between text-sm font-semibold text-navy md:hidden" onClick={() => setShowFilters((value) => !value)}>
            Filters
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className={`${showFilters ? 'mt-4 block' : 'hidden'} space-y-5 md:block`}>
            <div>
              <p className="text-sm font-semibold text-navy">Journey date</p>
              <p className="mt-1 text-sm text-muted">{committed.date || 'Any date in the sample'}</p>
            </div>
            <fieldset>
              <legend className="text-sm font-semibold text-navy">Travel class</legend>
              <div className="mt-2 space-y-2">
                {travelClasses.map((travelClass) => (
                  <label key={travelClass} className="flex items-center gap-2 text-sm text-ink">
                    <input type="checkbox" checked={classes.includes(travelClass)} onChange={() => toggle('classes', travelClass)} className="h-4 w-4 accent-accent" />
                    {travelClass}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-sm font-semibold text-navy">Departure time</legend>
              <div className="mt-2 space-y-2">
                {departureWindows.map((window) => (
                  <label key={window.id} className="flex items-start gap-2 text-sm text-ink">
                    <input type="checkbox" checked={windows.includes(window.id)} onChange={() => toggle('windows', window.id)} className="mt-0.5 h-4 w-4 accent-accent" />
                    <span>{window.label}<span className="block text-xs text-muted">{window.hint}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="block text-sm font-semibold text-navy">
              Train filters
              <input
                value={train}
                onChange={(event) => setFilters((form) => ({ ...form, train: event.target.value }))}
                placeholder="Name or number"
                className="mt-2 h-11 w-full rounded-xl border border-line px-3 text-sm font-normal text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </label>
            <Button variant="outline" className="w-full" onClick={resetFilters}>Reset filters</Button>
          </div>
        </aside>
        <section>
          <SampleNotice />
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold text-navy">{results.length} sample {results.length === 1 ? 'journey' : 'journeys'}</h1>
              <p className="mt-1 text-sm text-muted">
                Searching for {committed.passengers} {committed.passengers === '1' ? 'passenger' : 'passengers'}. An intention is not a reserved seat.
              </p>
            </div>
            <Select
              label="Sort"
              name="sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="sm:w-48"
              options={[
                { value: 'departure', label: 'Departure time' },
                { value: 'duration', label: 'Duration' },
                { value: 'name', label: 'Train name' },
              ]}
            />
          </div>
          <div className="mt-4 space-y-4">
            {results.length === 0 ? (
              <EmptyState
                title="No sample journeys match"
                description="Try another station, date, or class. This list only contains presentation records."
                action={<Button variant="outline" onClick={resetFilters}>Reset filters</Button>}
              />
            ) : (
              results.map((journey) => <JourneyCard key={journey.id} journey={journey} />)
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
