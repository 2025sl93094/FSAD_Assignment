import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle, XCircle, RotateCcw, Ban } from 'lucide-react';
import {
  getRequest,
  withdrawRequest,
  requestCancellation,
  approveRequest,
  rejectRequest,
  approveCancellation,
} from '../api/requests';
import { useAuthStore } from '../store/authStore';
import StatusBadge from '../components/StatusBadge';
import Spinner from '../components/Spinner';

const fmt = (d: string) =>
  new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

type ActionMode = 'approve' | 'reject' | 'approve-cancellation' | null;

export default function RequestDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const [actionMode, setActionMode] = useState<ActionMode>(null);
  const [remarks, setRemarks] = useState('');
  const [actionError, setActionError] = useState('');

  const { data: req, isLoading, isError } = useQuery({
    queryKey: ['request', id],
    queryFn: () => getRequest(Number(id)),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['request', id] });
    qc.invalidateQueries({ queryKey: ['my-requests'] });
    qc.invalidateQueries({ queryKey: ['pending-approvals'] });
  };

  const mutation = useMutation({
    mutationFn: async (mode: ActionMode) => {
      if (!req) return;
      if (mode === 'approve') return approveRequest(req.id, remarks || undefined);
      if (mode === 'reject') return rejectRequest(req.id, remarks || undefined);
      if (mode === 'approve-cancellation')
        return approveCancellation(req.id, remarks || undefined);
      if (mode === null) {
        // simple actions
      }
    },
    onSuccess: () => {
      invalidate();
      setActionMode(null);
      setRemarks('');
    },
    onError: (err: unknown) => {
      setActionError(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Action failed.'
      );
    },
  });

  const simpleMutation = useMutation({
    mutationFn: async (type: 'withdraw' | 'cancel') => {
      if (!req) return;
      if (type === 'withdraw') return withdrawRequest(req.id);
      return requestCancellation(req.id);
    },
    onSuccess: () => invalidate(),
    onError: (err: unknown) => {
      setActionError(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Action failed.'
      );
    },
  });

  if (isLoading)
    return (
      <div className="p-8 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  if (isError || !req)
    return (
      <div className="p-8 text-red-500">Failed to load request.</div>
    );

  const isRequester = user?.email === req.requesterEmail;
  const isApprover = user?.email === req.superiorEmail;

  return (
    <div className="p-8">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-800 text-sm mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Request #{req.id}</h1>
          <p className="text-gray-500 mt-1">
            Submitted by <span className="font-medium">{req.requesterEmail}</span>
          </p>
        </div>
        <StatusBadge status={req.status} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Details card */}
        <div className="lg:col-span-2 space-y-6">
          {/* Info */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Details</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div>
                <dt className="text-gray-500">From</dt>
                <dd className="font-medium text-gray-900">{fmt(req.requiredFromDate)}</dd>
              </div>
              <div>
                <dt className="text-gray-500">To</dt>
                <dd className="font-medium text-gray-900">{fmt(req.requiredToDate)}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Superior</dt>
                <dd className="font-medium text-gray-900 truncate">{req.superiorEmail}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Created</dt>
                <dd className="font-medium text-gray-900">{fmt(req.createdAt)}</dd>
              </div>
              {req.remarks && (
                <div className="col-span-2">
                  <dt className="text-gray-500">Remarks</dt>
                  <dd className="font-medium text-gray-900">{req.remarks}</dd>
                </div>
              )}
              {req.approverRemarks && (
                <div className="col-span-2">
                  <dt className="text-gray-500">Approver remarks</dt>
                  <dd className="font-medium text-gray-900">{req.approverRemarks}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Items */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Requested Items</h2>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">
                    Item
                  </th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">
                    Qty
                  </th>
                  {req.items[0]?.unitPrice != null && (
                    <>
                      <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">
                        Unit Price
                      </th>
                      <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">
                        Total
                      </th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {req.items.map((ri, i) => (
                  <tr key={i}>
                    <td className="px-6 py-3 text-gray-900">
                      {ri.item?.name ?? `Item #${ri.itemId}`}
                    </td>
                    <td className="px-6 py-3 text-right text-gray-600">{ri.quantity}</td>
                    {ri.unitPrice != null && (
                      <>
                        <td className="px-6 py-3 text-right text-gray-600">
                          ₹{ri.unitPrice.toFixed(2)}
                        </td>
                        <td className="px-6 py-3 text-right font-medium text-gray-900">
                          ₹{(ri.unitPrice * ri.quantity).toFixed(2)}
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Actions card */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Actions</h2>

            {actionError && (
              <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-xs">
                {actionError}
              </div>
            )}

            {/* Requester actions */}
            {isRequester && req.status === 'PENDING' && (
              <button
                onClick={() => simpleMutation.mutate('withdraw')}
                disabled={simpleMutation.isPending}
                className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg text-sm transition-colors"
              >
                {simpleMutation.isPending ? <Spinner size="sm" /> : <RotateCcw className="w-4 h-4" />}
                Withdraw
              </button>
            )}

            {isRequester && req.status === 'APPROVED' && (
              <button
                onClick={() => simpleMutation.mutate('cancel')}
                disabled={simpleMutation.isPending}
                className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-medium py-2 px-4 rounded-lg text-sm transition-colors"
              >
                {simpleMutation.isPending ? <Spinner size="sm" /> : <Ban className="w-4 h-4" />}
                Request Cancellation
              </button>
            )}

            {/* Approver actions */}
            {isApprover && (req.status === 'PENDING' || req.status === 'CANCELLATION_PENDING') && (
              <div className="space-y-2">
                {actionMode ? (
                  <div className="space-y-3">
                    <textarea
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Optional remarks…"
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                    />
                    <button
                      onClick={() => mutation.mutate(actionMode)}
                      disabled={mutation.isPending}
                      className={`w-full flex items-center justify-center gap-2 font-medium py-2 px-4 rounded-lg text-sm transition-colors ${
                        actionMode === 'reject'
                          ? 'bg-red-600 hover:bg-red-700 text-white'
                          : 'bg-green-600 hover:bg-green-700 text-white'
                      }`}
                    >
                      {mutation.isPending && <Spinner size="sm" />}
                      Confirm{' '}
                      {actionMode === 'approve'
                        ? 'Approval'
                        : actionMode === 'reject'
                        ? 'Rejection'
                        : 'Cancellation Approval'}
                    </button>
                    <button
                      onClick={() => {
                        setActionMode(null);
                        setRemarks('');
                      }}
                      className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg text-sm transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    {req.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => setActionMode('approve')}
                          className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Approve
                        </button>
                        <button
                          onClick={() => setActionMode('reject')}
                          className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      </>
                    )}
                    {req.status === 'CANCELLATION_PENDING' && (
                      <button
                        onClick={() => setActionMode('approve-cancellation')}
                        className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve Cancellation
                      </button>
                    )}
                  </>
                )}
              </div>
            )}

            {!isRequester && !isApprover && (
              <p className="text-sm text-gray-400">No actions available for your role on this request.</p>
            )}

            {isRequester &&
              !['PENDING', 'APPROVED'].includes(req.status) &&
              !isApprover && (
                <p className="text-sm text-gray-400">No actions available for this status.</p>
              )}
          </div>

          {/* Status flow hint */}
          <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Status</p>
            <div className="space-y-1 text-xs text-gray-500">
              <div className={req.status === 'PENDING' ? 'text-amber-600 font-semibold' : ''}>Pending</div>
              <div className={req.status === 'APPROVED' ? 'text-green-600 font-semibold' : ''}>Approved</div>
              <div className={req.status === 'CANCELLATION_PENDING' ? 'text-orange-600 font-semibold' : ''}>Cancellation Pending</div>
              <div className={req.status === 'CANCELLED' ? 'text-slate-600 font-semibold' : ''}>Cancelled</div>
              <div className={req.status === 'REJECTED' ? 'text-red-600 font-semibold' : ''}>Rejected</div>
              <div className={req.status === 'WITHDRAWN' ? 'text-gray-600 font-semibold' : ''}>Withdrawn</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
