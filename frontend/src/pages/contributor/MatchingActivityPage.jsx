import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import SampleNotice from '../../components/SampleNotice'
import StatusBadge from '../../components/StatusBadge'
import { contributorJourneys } from '../../data/sample'

const rows = contributorJourneys
  .filter((journey) => journey.status !== 'Closed')
  .map((journey) => ({
    id: journey.id,
    route: `${journey.from} → ${journey.to}`,
    train: journey.trainNumber,
    status: journey.status,
  }))

export default function MatchingActivityPage() {
  return (
    <div>
      <PageHeader
        title="Matching activity"
        description="Sample overlaps between intentions and searches. A match is not a confirmed seat."
      />
      <div className="mt-5">
        <SampleNotice />
      </div>
      <div className="mt-4">
        <DataTable
          caption="Sample matching activity"
          columns={[
            { key: 'route', header: 'Route', cell: (row) => row.route },
            { key: 'train', header: 'Train', cell: (row) => row.train },
            { key: 'status', header: 'Intent status', cell: (row) => <StatusBadge status={row.status} /> },
          ]}
          rows={rows}
        />
      </div>
    </div>
  )
}
