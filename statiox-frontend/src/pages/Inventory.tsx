import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PlusCircle, Pencil, Trash2, X, Package } from 'lucide-react';
import { getItems, createItem, updateItem, deleteItem } from '../api/items';
import { useAuthStore } from '../store/authStore';
import type { Item } from '../types';
import Spinner from '../components/Spinner';

const itemSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(1, 'Description is required'),
  quantityInStock: z.string().min(1, 'Required'),
  unitPrice: z.string().min(1, 'Required'),
});

type ItemForm = z.infer<typeof itemSchema>;

const inp =
  'w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent';

function ItemModal({
  item,
  onClose,
}: {
  item: Item | null;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ItemForm>({
    resolver: zodResolver(itemSchema),
    defaultValues: item
      ? {
          name: item.name,
          description: item.description,
          quantityInStock: String(item.quantityInStock),
          unitPrice: String(item.unitPrice),
        }
      : undefined,
  });

  const mutation = useMutation({
    mutationFn: (data: ItemForm) =>
      item
        ? updateItem(item.id, {
            ...data,
            quantityInStock: Number(data.quantityInStock),
            unitPrice: Number(data.unitPrice),
          })
        : createItem({
            ...data,
            quantityInStock: Number(data.quantityInStock),
            unitPrice: Number(data.unitPrice),
          }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['items'] });
      onClose();
    },
    onError: (err: unknown) => {
      setApiError(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Operation failed.'
      );
    },
  });

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">{item ? 'Edit Item' : 'Add Item'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="p-6 space-y-4">
          {apiError && (
            <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {apiError}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input {...register('name')} className={inp} placeholder="Ballpoint pens (box)" />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea {...register('description')} rows={2} className={inp} placeholder="Brief description…" />
            {errors.description && (
              <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock qty</label>
              <input {...register('quantityInStock')} type="number" min={0} className={inp} />
              {errors.quantityInStock && (
                <p className="mt-1 text-xs text-red-500">{errors.quantityInStock.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit price (₹)</label>
              <input
                {...register('unitPrice')}
                type="number"
                step="0.01"
                min={0.01}
                className={inp}
              />
              {errors.unitPrice && (
                <p className="mt-1 text-xs text-red-500">{errors.unitPrice.message}</p>
              )}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting || mutation.isPending}
              className="flex-1 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
            >
              {(isSubmitting || mutation.isPending) && <Spinner size="sm" />}
              {item ? 'Save changes' : 'Add item'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 rounded-lg text-sm transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Inventory() {
  const user = useAuthStore((s) => s.user);
  const qc = useQueryClient();
  const isManager = user?.role === 'MANAGER';

  const [modalItem, setModalItem] = useState<Item | null | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const { data: items = [], isLoading, isError } = useQuery({
    queryKey: ['items'],
    queryFn: getItems,
    staleTime: 60 * 1000,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteItem,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['items'] }),
    onError: (err: unknown) => {
      setDeleteError(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Delete failed.'
      );
    },
  });

  const filtered = items.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="text-gray-500 mt-1">Available stationery items</p>
        </div>
        {isManager && (
          <button
            onClick={() => setModalItem(null)}
            className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Add Item
          </button>
        )}
      </div>

      {deleteError && (
        <div className="mb-4 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {deleteError}
        </div>
      )}

      {/* Search */}
      <div className="mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search items…"
          className="w-full max-w-sm border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
        />
      </div>

      {isLoading && (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      )}
      {isError && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-6 py-4 text-red-600">
          Failed to load items.
        </div>
      )}

      {!isLoading && !isError && (
        <>
          {filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 px-6 py-16 text-center">
              <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-400">
                {search ? 'No items match your search.' : 'No items in inventory.'}
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Name
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">
                      Description
                    </th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Stock
                    </th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Unit Price
                    </th>
                    {isManager && <th className="px-6 py-3" />}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">{item.name}</td>
                      <td className="px-6 py-4 text-gray-500 hidden md:table-cell max-w-xs truncate">
                        {item.description}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-600">
                        <span
                          className={
                            item.quantityInStock === 0
                              ? 'text-red-500 font-medium'
                              : item.quantityInStock < 10
                              ? 'text-amber-600 font-medium'
                              : ''
                          }
                        >
                          {item.quantityInStock}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-gray-900 font-medium">
                        ₹{item.unitPrice.toFixed(2)}
                      </td>
                      {isManager && (
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setModalItem(item)}
                              className="text-gray-400 hover:text-violet-600 transition-colors"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Delete "${item.name}"?`)) {
                                  deleteMutation.mutate(item.id);
                                }
                              }}
                              disabled={deleteMutation.isPending}
                              className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      {modalItem !== undefined && (
        <ItemModal item={modalItem} onClose={() => setModalItem(undefined)} />
      )}
    </div>
  );
}
