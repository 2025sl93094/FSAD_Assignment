import { useQuery } from '@tanstack/react-query';
import { BarChart2 } from 'lucide-react';
import { getCostReport } from '../api/reports';
import Spinner from '../components/Spinner';

const isCurrencyKey = (key: string) =>
  /cost|price|amount|expenditure|spend|budget/i.test(key) &&
  !/quantity|qty|count|stock/i.test(key);

function renderValue(val: unknown, fieldKey = '', depth = 0): React.ReactNode {
  if (val === null || val === undefined) return <span className="text-gray-400">—</span>;
  if (typeof val === 'number') {
    if (isCurrencyKey(fieldKey))
      return <span className="font-medium text-gray-900">₹{val.toFixed(2)}</span>;
    return (
      <span className="text-gray-900">{Number.isInteger(val) ? val : val.toFixed(2)}</span>
    );
  }
  if (typeof val === 'string' || typeof val === 'boolean')
    return <span className="text-gray-900">{String(val)}</span>;
  if (Array.isArray(val)) {
    if (val.length === 0) return <span className="text-gray-400">empty</span>;
    if (typeof val[0] === 'object') {
      const keys = Object.keys(val[0] as object);
      return (
        <table className="w-full text-sm mt-2">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {keys.map((k) => (
                <th key={k} className="text-left px-4 py-2 text-xs font-semibold text-gray-500 uppercase">
                  {k.replace(/([A-Z])/g, ' $1').trim()}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {(val as Record<string, unknown>[]).map((row, i) => (
              <tr key={i}>
                {keys.map((k) => (
                  <td key={k} className="px-4 py-2 text-gray-700">
                    {renderValue(row[k], k, depth + 1)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    }
    return <span>{val.join(', ')}</span>;
  }
  if (typeof val === 'object') {
    return (
      <dl className={`space-y-2 ${depth > 0 ? 'mt-1' : ''}`}>
        {Object.entries(val as Record<string, unknown>).map(([k, v]) => (
          <div key={k} className="flex flex-col sm:flex-row sm:items-start gap-1">
            <dt className="text-gray-500 text-sm min-w-[180px] capitalize">
              {k.replace(/([A-Z])/g, ' $1').trim()}
            </dt>
            <dd>{renderValue(v, k, depth + 1)}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return null;
}

export default function Reports() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['cost-report'],
    queryFn: getCostReport,
    staleTime: 60 * 1000,
  });

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Cost Report</h1>
        <p className="text-gray-500 mt-1">Overview of stationery expenditure</p>
      </div>

      {isLoading && (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      )}
      {isError && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-6 py-4 text-red-600">
          Failed to load report.
        </div>
      )}

      {!isLoading && !isError && data != null && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-violet-100 p-2 rounded-lg">
              <BarChart2 className="w-5 h-5 text-violet-600" />
            </div>
            <h2 className="font-semibold text-gray-900">Report Data</h2>
          </div>
          {renderValue(data)}
        </div>
      )}

      {!isLoading && !isError && data == null && (
        <div className="bg-white rounded-xl border border-gray-200 px-6 py-16 text-center text-gray-400">
          No report data available.
        </div>
      )}
    </div>
  );
}
