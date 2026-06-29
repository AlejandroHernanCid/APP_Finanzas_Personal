import React from 'react';

export default function MonthlyTabs({ activeMonth = '2026-06', setActiveMonth }) {
  // Helper to format YYYY-MM into readable month and year
  const formatMonthName = (monthStr) => {
    if (!monthStr || !monthStr.includes('-')) return monthStr;
    const [year, monthVal] = monthStr.split('-');
    const monthNames = [
      'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
      'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'
    ];
    const index = parseInt(monthVal, 10) - 1;
    return `${monthNames[index]} ${year}`;
  };

  const handlePrev = () => {
    const [year, month] = activeMonth.split('-').map(Number);
    const d = new Date(year, month - 2, 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    setActiveMonth(`${yyyy}-${mm}`);
  };

  const handleNext = () => {
    const [year, month] = activeMonth.split('-').map(Number);
    const d = new Date(year, month, 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    setActiveMonth(`${yyyy}-${mm}`);
  };

  return (
    <section className="w-full flex justify-center py-2">
      <div className="flex items-center gap-6 bg-surface-container-low px-6 py-2.5 rounded-full border border-surface-container-high shadow-sm hover:shadow-md transition-shadow">
        <button
          onClick={handlePrev}
          className="text-on-surface-variant hover:bg-surface-container-high p-2 rounded-full transition-colors flex items-center justify-center cursor-pointer"
          title="Mes Anterior"
        >
          <span className="material-symbols-outlined text-[24px]">chevron_left</span>
        </button>
        <span className="text-title-md font-title-md text-primary font-bold min-w-[160px] text-center select-none tracking-wide">
          {formatMonthName(activeMonth)}
        </span>
        <button
          onClick={handleNext}
          className="text-on-surface-variant hover:bg-surface-container-high p-2 rounded-full transition-colors flex items-center justify-center cursor-pointer"
          title="Mes Siguiente"
        >
          <span className="material-symbols-outlined text-[24px]">chevron_right</span>
        </button>
      </div>
    </section>
  );
}
