import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FileText, Clock, CheckCircle, PlusCircle } from 'lucide-react';
import { getMyRequests } from '../api/requests';
import { getPendingApprovals } from '../api/requests';
import { useAuthStore } from '../store/authStore';
import StatusBadge from '../components/StatusBadge';
import Spinner from '../components/Spinner';

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
      <div className={`${color} p-3 rounded-lg`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

const fmt = (d: string) =>
  new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);

  const { data: myRequests, isLoading: loadingReq } = useQuery({
    queryKey: ['my-requests'],
    queryFn: getMyRequests,
    staleTime: 30 * 1000,
  });

  const { data: pendingApprovals, isLoading: loadingApprovals } = useQuery({
    queryKey: ['pending-approvals'],
    queryFn: getPendingApprovals,
    staleTime: 30 * 1000,
  });

  const total = myRequests?.length ?? 0;
  const pending = myRequests?.filter((r) => r.status === 'PENDING').length ?? 0;
  const approved = myRequests?.filter((r) => r.status === 'APPROVED').length ?? 0;
  const pendingCount = pendingApprovals?.length ?? 0;

  const recent = myRequests?.slice(0, 5) ?? [];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}!
        </h1>
        <p className="text-gray-500 mt-1">Here's an overview of your requests.</p>
      </div>

      {/* Stats */}
      {loadingReq || loadingApprovals ? (
        <div className="flex justify-center py-10">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Total Requests" value={total} icon={FileText} color="bg-violet-500" />
            <StatCard label="Pending" value={pending} icon={Clock} color="bg-amber-500" />
            <StatCard label="Approved" value={approved} icon={CheckCircle} color="bg-green-500" />
            <StatCard
              label="Awaiting My Approval"
              value={pendingCount}
              icon={Clock}
              color="bg-orange-500"
            />
          </div>

          {/* Quick actions */}
          <div className="flex gap-3 mb-8">
            <Link
              to="/requests/new"
              className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              New Request
            </Link>
            {pendingCount > 0 && (
              <Link
                to="/pending-approvals"
                className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg border border-gray-200 transition-colors"
              >
                <Clock className="w-4 h-4" />
                Review Approvals ({pendingCount})
              </Link>
            )}
          </div>

          {/* Recent requests */}
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Recent Requests</h2>
              <Link to="/my-requests" className="text-sm text-violet-600 hover:underline">
                View all
              </Link>
            </div>
            {recent.length === 0 ? (
              <div className="px-6 py-10 text-center text-gray-400">
                No requests yet.{' '}
                <Link to="/requests/new" className="text-violet-600 hover:underline">
                  Create your first request
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {recent.map((req) => (
                  <Link
                    key={req.id}
                    to={`/requests/${req.id}`}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">Request #{req.id}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {fmt(req.requiredFromDate)} – {fmt(req.requiredToDate)}
                      </p>
                    </div>
                    <StatusBadge status={req.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
