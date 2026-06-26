import React, { useState } from 'react';

export default function QuickAddForm({ onAddTransaction }) {
  const [txType, setTxType] = useState('expense'); // 'expense' | 'income'
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      setError('Por favor, introduce una cantidad válida mayor que 0.');
      setSuccess(false);
      return;
    }
    if (!category) {
      setError('Por favor, selecciona una categoría.');
      setSuccess(false);
      return;
    }

    setError('');
    setSuccess(true);
    if (onAddTransaction) {
      onAddTransaction({
        type: txType,
        amount: parseFloat(amount),
        category
      });
    }

    // Reset form after short delay
    setTimeout(() => {
      setAmount('');
      setCategory('');
      setSuccess(false);
    }, 1500);
  };

  return (
    <section className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_4px_20px_rgba(15,23,42,0.05)]">
      <h2 className="text-headline-sm font-headline-sm text-on-surface mb-4 flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">add_circle</span>
        Añadir Rápido
      </h2>

      {/* Selector Gasto / Ingreso */}
      <div className="flex gap-2 mb-4 bg-surface-container-low p-1 rounded-lg border border-outline-variant/30">
        <button
          type="button"
          onClick={() => {
            setTxType('expense');
            setCategory('');
            setError('');
          }}
          className={`flex-1 py-2 text-label-sm rounded-md transition-all ${
            txType === 'expense'
              ? 'bg-primary text-on-primary font-bold shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          Gasto
        </button>
        <button
          type="button"
          onClick={() => {
            setTxType('income');
            setCategory('');
            setError('');
          }}
          className={`flex-1 py-2 text-label-sm rounded-md transition-all ${
            txType === 'income'
              ? 'bg-primary text-on-primary font-bold shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          Ingreso
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div className="text-error bg-error-container/40 border border-error/20 p-3 rounded-lg text-label-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="text-primary bg-primary-fixed/20 border border-primary/20 p-3 rounded-lg text-label-sm font-medium">
            ¡Transacción registrada correctamente!
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label className="text-label-sm font-label-sm text-on-surface-variant">Cantidad</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-body-md text-body-md">
              €
            </span>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-10 pr-4 py-3 text-body-md font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
              placeholder="0.00"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-label-sm font-label-sm text-on-surface-variant">Categoría</label>
          <div className="relative">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-4 pr-10 py-3 text-body-md font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none appearance-none transition-colors"
            >
              <option value="" disabled>
                Seleccionar categoría...
              </option>
              {txType === 'expense' ? (
                <>
                  <option value="groceries">Alimentación</option>
                  <option value="utilities">Servicios (Agua, Luz...)</option>
                  <option value="entertainment">Ocio / Salir</option>
                  <option value="dining">Restaurantes</option>
                  <option value="transport">Transporte / Gasolina</option>
                </>
              ) : (
                <>
                  <option value="salary_alex">Sueldo Alex</option>
                  <option value="salary_aroa">Sueldo Aroa</option>
                  <option value="extra">Ingreso Extra</option>
                  <option value="other">Otros</option>
                </>
              )}
            </select>
            <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
              expand_more
            </span>
          </div>
        </div>

        <button
          type="submit"
          className="mt-2 w-full bg-primary text-on-primary py-4 rounded-lg text-label-md font-label-md hover:bg-on-primary-fixed-variant transition-colors active:scale-[0.98] h-[56px] flex items-center justify-center gap-2 shadow-sm"
        >
          <span className="material-symbols-outlined text-[20px]">check</span>
          {txType === 'expense' ? 'Añadir Gasto' : 'Añadir Ingreso'}
        </button>
      </form>
    </section>
  );
}
