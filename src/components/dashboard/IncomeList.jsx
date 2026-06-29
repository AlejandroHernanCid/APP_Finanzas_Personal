import React, { useState } from 'react';

export default function IncomeList({ incomes, onUpdateIncome, onDeleteIncome }) {
  const [editingIncome, setEditingIncome] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editAmount, setEditAmount] = useState('');

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(val);
  };

  const handleOpenEdit = (inc) => {
    setEditingIncome(inc);
    setEditName(inc.name);
    setEditDescription(inc.description || '');
    setEditAmount(inc.amount.toString());
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editName || !editAmount) return;

    if (onUpdateIncome) {
      onUpdateIncome({
        ...editingIncome,
        name: editName,
        description: editDescription,
        amount: parseFloat(editAmount)
      });
    }

    setEditingIncome(null);
  };

  return (
    <section className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_4px_20px_rgba(15,23,42,0.05)]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-headline-sm font-headline-sm text-on-surface flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">arrow_downward</span>
          Ingresos
        </h2>
        <button className="text-primary text-label-sm font-label-sm hover:underline">Ver Todo</button>
      </div>
      <div className="flex flex-col gap-4">
        {incomes && incomes.map((inc) => (
          <div
            key={inc.id}
            className="flex justify-between items-center p-4 bg-surface rounded-lg border border-surface-container-high hover:bg-surface-container-low transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined">{inc.icon || 'work'}</span>
              </div>
              <div>
                <h3 className="text-label-md font-label-md text-on-surface">{inc.name}</h3>
                <p className="text-label-sm font-label-sm text-on-surface-variant">{inc.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-body-md font-body-md text-primary font-medium mr-2">
                +{formatCurrency(inc.amount)}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEdit(inc);
                }}
                className="text-on-surface-variant hover:bg-surface-container-high p-1.5 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                title="Editar Ingreso"
              >
                <span className="material-symbols-outlined text-[18px]">edit</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`¿Estás seguro de que deseas eliminar el ingreso "${inc.name}"?`)) {
                    if (onDeleteIncome) {
                      onDeleteIncome(inc.id);
                    }
                  }
                }}
                className="text-error hover:bg-error-container/20 p-1.5 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                title="Eliminar Ingreso"
              >
                <span className="material-symbols-outlined text-[18px]">delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de edición de ingresos */}
      {editingIncome && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl max-w-sm w-full p-6 shadow-2xl border border-outline-variant animate-fade-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-headline-sm text-on-surface">Editar Ingreso</h3>
              <button
                onClick={() => setEditingIncome(null)}
                className="text-on-surface-variant hover:bg-surface-container-low p-1 rounded-full"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Nombre</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2.5 text-body-md text-on-surface focus:border-primary outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Descripción</label>
                <input
                  type="text"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2.5 text-body-md text-on-surface focus:border-primary outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Cantidad (€)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2.5 text-body-md text-on-surface focus:border-primary outline-none"
                />
              </div>

              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`¿Estás seguro de que deseas eliminar el ingreso "${editingIncome.name}"?`)) {
                      if (onDeleteIncome) {
                        onDeleteIncome(editingIncome.id);
                      }
                      setEditingIncome(null);
                    }
                  }}
                  className="flex-1 bg-error-container text-on-error-container border border-error/20 py-3 rounded-lg text-label-md font-bold hover:bg-error hover:text-white transition-colors cursor-pointer"
                >
                  Eliminar
                </button>
                <button
                  type="submit"
                  className="flex-[2] bg-primary text-on-primary py-3 rounded-lg text-label-md font-bold hover:bg-on-primary-fixed-variant transition-colors cursor-pointer"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
