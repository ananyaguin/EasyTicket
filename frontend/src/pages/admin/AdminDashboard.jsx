import DataTable from '../../components/DataTable'
import PageHeader from '../../components/PageHeader'
import SampleNotice from '../../components/SampleNotice'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import { adminStats, contributorJourneys, sampleActivity, sampleUsers } from '../../data/sample'

export default function AdminDashboard() {
  return (
    <div>
      <PageHeader title="Admin overview" description="Management layout for the platform preview. Figures are sample counts, not a live report." />
      <div className="mt-5">
        <SampleNotice />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {adminStats.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} hint={stat.hint} />
        ))}
      </div>
      <section id="users" className="mt-8">
        <h2 className="text-lg font-semibold text-navy">Users</h2>
        <div className="mt-3">
          <DataTable
            caption="Sample users"
            columns={[
              { key: 'label', header: 'Account', cell: (row) => row.label },
              { key: 'role', header: 'Role', cell: (row) => row.role },
              { key: 'status', header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
            ]}
            rows={sampleUsers}
          />
        </div>
      </section>
      <section id="intentions" className="mt-8">
        <h2 className="text-lg font-semibold text-navy">Cancellation intentions</h2>
        <div className="mt-3">
          <DataTable
            caption="Sample cancellation intentions"
            columns={[
              { key: 'train', header: 'Train', cell: (row) => row.trainNumber },
              { key: 'route', header: 'Route', cell: (row) => `${row.from} → ${row.to}` },
              { key: 'class', header: 'Class', cell: (row) => row.travelClass },
              { key: 'status', header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
            ]}
            rows={contributorJourneys}
          />
        </div>
      </section>
      <section id="activity" className="mt-8">
        <h2 className="text-lg font-semibold text-navy">Recent platform activity</h2>
        <div className="mt-3">
          <DataTable
            caption="Sample platform activity"
            columns={[
              { key: 'when', header: 'When', cell: (row) => row.when },
              { key: 'event', header: 'Event', cell: (row) => row.event },
              { key: 'area', header: 'Area', cell: (row) => row.area },
            ]}
            rows={sampleActivity}
          />
        </div>
      </section>
    </div>
  )
}
