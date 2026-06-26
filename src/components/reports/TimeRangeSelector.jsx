import React from 'react';

export default function TimeRangeSelector({ activeRange = '3 MESES', setActiveRange }) {
  const ranges = ['3 MESES', '6 MESES', 'ESTE AÑO', 'PERSONALIZADO'];

  return (
    <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-2">
      {ranges.map((range) => {
        const isActive = range === activeRange;
        return (
          <button
            key={range}
            onClick={() => setActiveRange && setActiveRange(range)}
            className={`shrink-0 font-label-md text-label-md px-4 py-2 rounded-full border transition-all active:scale-95 whitespace-nowrap ${
              isActive
                ? 'bg-primary-container text-on-primary-container border-transparent shadow-sm font-bold'
                : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:bg-surface-container-high'
            }`}
          >
            {range}
          </button>
        );
      })}
    </div>
  );
}
