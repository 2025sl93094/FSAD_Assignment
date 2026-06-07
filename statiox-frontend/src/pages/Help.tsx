import { useQuery } from '@tanstack/react-query';
import { HelpCircle } from 'lucide-react';
import { getHelp } from '../api/help';
import Spinner from '../components/Spinner';

function renderHelp(data: unknown): React.ReactNode {
  if (typeof data === 'string') {
    return (
      <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">{data}</div>
    );
  }
  if (Array.isArray(data)) {
    return (
      <ul className="space-y-3">
        {(data as unknown[]).map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-gray-700">
            <span className="text-violet-500 font-bold mt-0.5">•</span>
            {typeof item === 'string' ? item : JSON.stringify(item)}
          </li>
        ))}
      </ul>
    );
  }
  if (typeof data === 'object' && data !== null) {
    return (
      <dl className="space-y-4">
        {Object.entries(data as Record<string, unknown>).map(([k, v]) => (
          <div key={k}>
            <dt className="font-semibold text-gray-900 capitalize mb-1">
              {k.replace(/([A-Z_])/g, (m) => (m === '_' ? ' ' : ` ${m}`)).trim()}
            </dt>
            <dd className="text-gray-700 text-sm">{renderHelp(v)}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return <span className="text-gray-700 text-sm">{String(data)}</span>;
}

export default function Help() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['help'],
    queryFn: getHelp,
    staleTime: 10 * 60 * 1000,
  });

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Help</h1>
        <p className="text-gray-500 mt-1">Guidance on using StatioX</p>
      </div>

      {isLoading && (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      )}
      {isError && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-6 py-4 text-red-600">
          Failed to load help content.
        </div>
      )}

      {!isLoading && !isError && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-violet-100 p-2 rounded-lg">
              <HelpCircle className="w-5 h-5 text-violet-600" />
            </div>
            <h2 className="font-semibold text-gray-900">How to use StatioX</h2>
          </div>
          {data != null ? (
            renderHelp(data)
          ) : (
            <p className="text-gray-400">No help content available.</p>
          )}
        </div>
      )}
    </div>
  );
}
