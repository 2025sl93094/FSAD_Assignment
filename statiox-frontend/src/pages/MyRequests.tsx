import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PlusCircle, ChevronRight } from 'lucide-react';
import { getMyRequests } from '../api/requests';
import StatusBadge from '../components/StatusBadge';
import Spinner from '../components/Spinner';

const fmt = (d: string) =>
  new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export default function MyRequests() {
  const { data: requests, isLoading, isError } = useQuery({
    queryKey: ['my-requests'],
    queryFn: getMyRequests,
    staleTime: 30 * 1000,
  });

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Requests</h1>
          <p className="text-gray-500 mt-1">All stationery requests you've submitted</p>
        </div>
        <Link
          to="/requests/new"
          className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          New Request
        </Link>
      </div>

      {isLoading && (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      )}
      {isError && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-6 py-4 text-red-600">
          Failed to load requests.
        </div>
      )}

      {!isLoading && !isError && (
        <>
          {(requests?.length ?? 0) === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 px-6 py-16 text-center">
              <p className="text-gray-400 mb-3">You haven't submitted any requests yet.</p>
              <Link
                to="/requests/new"
                className="inline-flex items-center gap-2 text-violet-600 font-medium hover:underline text-sm"
              >
                <PlusCircle className="w-4 h-4" />
                Create your first request
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      ID
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Period
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Superior
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Items
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Status
                    </th>
                    <th className="px-6 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {requests?.map((req) => (
                    <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">#{req.id}</td>
                      <td className="px-6 py-4 text-gray-600">
                        {fmt(req.requiredFromDate)} – {fmt(req.requiredToDate)}
                      </td>
                      <td className="px-6 py-4 text-gray-600 max-w-[180px] truncate">
                        {req.superiorEmail}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{req.items.length}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/requests/${req.id}`}
                          className="text-violet-600 hover:text-violet-800 inline-flex items-center gap-1"
                        >
                          View
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
