import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusCircle, Trash2 } from 'lucide-react';
import { getItems } from '../api/items';
import { createRequest } from '../api/requests';
import { useAuthStore } from '../store/authStore';
import Spinner from '../components/Spinner';

const schema = z.object({
  superiorEmail: z.string().email('Invalid superior email'),
  requiredFromDate: z.string().min(1, 'Required'),
  requiredToDate: z.string().min(1, 'Required'),
  remarks: z.string().optional(),
  items: z
    .array(
      z.object({
        itemId: z.string().min(1, 'Select an item'),
        quantity: z.string().min(1, 'Required'),
      })
    )
    .min(1, 'Add at least one item'),
});

type FormData = z.infer<typeof schema>;

const inp =
  'w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent';

export default function NewRequest() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [apiError, setApiError] = useState('');

  const { data: items = [], isLoading: loadingItems } = useQuery({
    queryKey: ['items'],
    queryFn: getItems,
    staleTime: 60 * 1000,
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      superiorEmail: user?.superiorEmail ?? '',
      items: [{ itemId: '', quantity: '1' }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const mutation = useMutation({
    mutationFn: createRequest,
    onSuccess: (req) => {
      qc.invalidateQueries({ queryKey: ['my-requests'] });
      navigate(`/requests/${req.id}`);
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Failed to submit request.';
      setApiError(msg);
    },
  });

  const onSubmit = (data: FormData) => {
    setApiError('');
    mutation.mutate({
      superiorEmail: data.superiorEmail,
      requiredFromDate: data.requiredFromDate,
      requiredToDate: data.requiredToDate,
      remarks: data.remarks ?? '',
      items: data.items.map((i) => ({ itemId: Number(i.itemId), quantity: Number(i.quantity) })),
    });
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">New Request</h1>
        <p className="text-gray-500 mt-1">Submit a new stationery requisition</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-6">
        {apiError && (
          <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {apiError}
          </div>
        )}

        {/* Basic details */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Request Details</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Superior email</label>
            <input {...register('superiorEmail')} type="email" className={inp} />
            {errors.superiorEmail && (
              <p className="mt-1 text-xs text-red-500">{errors.superiorEmail.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">From date</label>
              <input {...register('requiredFromDate')} type="date" className={inp} />
              {errors.requiredFromDate && (
                <p className="mt-1 text-xs text-red-500">{errors.requiredFromDate.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">To date</label>
              <input {...register('requiredToDate')} type="date" className={inp} />
              {errors.requiredToDate && (
                <p className="mt-1 text-xs text-red-500">{errors.requiredToDate.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Remarks <span className="text-gray-400">(optional)</span>
            </label>
            <textarea
              {...register('remarks')}
              rows={3}
              className={inp}
              placeholder="Any additional notes…"
            />
          </div>
        </div>

        {/* Items */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Items</h2>
            <button
              type="button"
              onClick={() => append({ itemId: '', quantity: '1' })}
              className="inline-flex items-center gap-1.5 text-violet-600 hover:text-violet-800 text-sm font-medium"
            >
              <PlusCircle className="w-4 h-4" />
              Add item
            </button>
          </div>

          {errors.items?.root && (
            <p className="mb-3 text-xs text-red-500">{errors.items.root.message}</p>
          )}
          {typeof errors.items?.message === 'string' && (
            <p className="mb-3 text-xs text-red-500">{errors.items.message}</p>
          )}

          {loadingItems ? (
            <div className="flex justify-center py-4">
              <Spinner />
            </div>
          ) : (
            <div className="space-y-3">
              {fields.map((field, idx) => (
                <div key={field.id} className="flex items-start gap-3">
                  <div className="flex-1">
                    <select
                      {...register(`items.${idx}.itemId`)}
                      className={inp}
                    >
                      <option value={0}>Select item…</option>
                      {items.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} — ₹{item.unitPrice.toFixed(2)} (stock: {item.quantityInStock})
                        </option>
                      ))}
                    </select>
                    {errors.items?.[idx]?.itemId && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.items[idx]?.itemId?.message}
                      </p>
                    )}
                  </div>
                  <div className="w-24">
                    <input
                      {...register(`items.${idx}.quantity`)}
                      type="number"
                      min={1}
                      placeholder="Qty"
                      className={inp}
                    />
                    {errors.items?.[idx]?.quantity && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.items[idx]?.quantity?.message}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(idx)}
                    disabled={fields.length === 1}
                    className="mt-0.5 text-gray-400 hover:text-red-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSubmitting || mutation.isPending}
            className="bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-medium py-2 px-6 rounded-lg transition-colors flex items-center gap-2 text-sm"
          >
            {(isSubmitting || mutation.isPending) && <Spinner size="sm" />}
            {isSubmitting || mutation.isPending ? 'Submitting…' : 'Submit Request'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="bg-white hover:bg-gray-50 text-gray-700 font-medium py-2 px-6 rounded-lg border border-gray-200 transition-colors text-sm"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
