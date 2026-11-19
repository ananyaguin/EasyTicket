import { passengerOptions, toOptions, travelClasses } from '../data/options'
import Button from './Button'
import DatePicker from './DatePicker'
import Input from './Input'
import Select from './Select'

export default function SearchPanel({ values, onChange, onSubmit }) {
  function update(event) {
    onChange(event.target.name, event.target.value)
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_auto] xl:items-end">
      <Input label="From" name="from" value={values.from} onChange={update} placeholder="Mumbai Central" />
      <Input label="To" name="to" value={values.to} onChange={update} placeholder="New Delhi" />
      <DatePicker label="Journey date" name="date" value={values.date} onChange={update} />
      <Select label="Travel class" name="travelClass" value={values.travelClass} onChange={update} placeholder="Any class" options={toOptions(travelClasses)} />
      <Select label="Passengers" name="passengers" value={values.passengers} onChange={update} options={toOptions(passengerOptions)} />
      <Button type="submit" className="w-full xl:w-auto">Search</Button>
    </form>
  )
}
