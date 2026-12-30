import { useState } from 'react';

function DownloadOnlyView() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  async function handleDownload() {
    setStatus('loading');
    try {
      const res = await fetch('/downloads/index.html', { credentials: 'include', cache: 'no-store' });
      const text = await res.text();
      if (!res.ok || text.length < 500000 || !text.includes('__ostaraCars')) {
        throw new Error('Could not fetch standalone HTML');
      }
      const blob = new Blob([text], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'index.html';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        a.remove();
        URL.revokeObjectURL(url);
      }, 5000);
      setStatus('done');
    } catch {
      setStatus('error');
    }
  }

  return (
    <main className="flex h-full w-full items-center justify-center bg-[#0f151e] p-6 text-slate-100">
      <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-[#151d28] p-6 text-center shadow-2xl">
        <h1 className="text-lg font-bold">Mini Open City — Standalone</h1>
        <p className="mt-2 text-sm text-slate-400">
          Lightweight download mode (skips 3D graphics so mobile browsers do not crash).
        </p>
        <button
          type="button"
          onClick={handleDownload}
          disabled={status === 'loading'}
          className="mt-5 w-full rounded-xl bg-sky-600 px-4 py-3 font-semibold text-white hover:bg-sky-500 disabled:opacity-60"
        >
          {status === 'loading' ? 'Preparing index.html…' : 'Download index.html'}
        </button>
        {status === 'done' && (
          <p className="mt-3 text-xs text-emerald-400">Download started—check your Downloads folder for index.html.</p>
        )}
        {status === 'error' && (
          <p className="mt-3 text-xs text-rose-400">Auth cookie blocked here—open the URL in Chrome first, then tap Download.</p>
        )}
      </div>
    </main>
  );
}

export default function App() {
  const isDlMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).has('dl');

  if (isDlMode) {
    return <DownloadOnlyView />;
  }

  return (
    <main className="h-full w-full overflow-hidden bg-[#121821]">
      <iframe
        key="mini-city-v20"
        src="/mini-city.html?v=20"
        title="Mini Open City"
        className="h-full w-full border-0"
        allow="fullscreen"
      />
    </main>
  );
}
