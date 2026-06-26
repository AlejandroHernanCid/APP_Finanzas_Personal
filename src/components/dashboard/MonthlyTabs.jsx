import React from 'react';

export default function MonthlyTabs({ activeMonth = 'AGOSTO', setActiveMonth }) {
  const months = ['JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE'];

  return (
    <section className="w-full">
      <div className="flex overflow-x-auto hide-scrollbar gap-2 py-2 border-b border-surface-container-high relative">
        {months.map((month) => {
          const isActive = month === activeMonth;
          return (
            <button
              key={month}
              onClick={() => setActiveMonth && setActiveMonth(month)}
              className={`text-label-md font-label-md px-4 py-2 hover:bg-surface-container-low rounded-t-lg transition-all whitespace-nowrap relative ${
                isActive
                  ? 'text-primary font-bold after:content-[\'\'] after:absolute after:bottom-[-1px] after:left-0 after:w-full after:h-0.5 after:bg-primary'
                  : 'text-on-surface-variant'
              }`}
            >
              {month}
            </button>
          );
        })}
      </div>
    </section>
  );
}
