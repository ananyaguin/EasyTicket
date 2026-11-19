import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import SampleNotice from '../../components/SampleNotice'
import StatusBadge from '../../components/StatusBadge'
import { sampleRequests } from '../../data/sample'

export default function MyRequestsPage() {
  return (
    <div>
      <PageHeader title="My requests" description="Sample availability requests. None of them reserve or transfer a seat." />
      <div className="mt-5">
        <SampleNotice />
      </div>
      <div className="mt-4">
        <DataTable
          caption="Sample availability requests"
          columns={[
            { key: 'route', header: 'Route', cell: (row) => row.route },
            { key: 'date', header: 'Date', cell: (row) => row.date },
            { key: 'class', header: 'Class', cell: (row) => row.travelClass },
            { key: 'status', header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
            { key: 'seat', header: 'Seat reserved', cell: (row) => row.seat },
          ]}
          rows={sampleRequests}
        />
      </div>
    </div>
  )
}
