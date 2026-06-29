import React, { useState } from 'react';

const INCOME_PRESET_ICONS = [
  { name: 'work', label: 'Trabajo' },
  { name: 'payments', label: 'Nómina' },
  { name: 'monetization_on', label: 'Monedas' },
  { name: 'account_balance', label: 'Banco' },
  { name: 'savings', label: 'Ahorros' },
  { name: 'trending_up', label: 'Extras' },
  { name: 'storefront', label: 'Negocio' },
  { name: 'redeem', label: 'Regalo' }
];

export default function IncomeList({ incomes, onUpdateIncome, onDeleteIncome, onAddIncome }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newIcon, setNewIcon] = useState('work');

  const [editingIncome, setEditingIncome] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editIcon, setEditIcon] = useState('work');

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
    setEditIcon(inc.icon || 'work');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editName || editAmount === '') return;

    if (onUpdateIncome) {
      onUpdateIncome({
        ...editingIncome,
        name: editName,
        description: editDescription,
        amount: parseFloat(editAmount),
        icon: editIcon
      });
    }

    setEditingIncome(null);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName) return;

    if (onAddIncome) {
      onAddIncome({
        name: newName,
        description: newDescription,
        amount: parseFloat(newAmount) || 0.00,
        icon: newIcon
      });
    }

    // Reset and close
    setNewName('');
    setNewDescription('');
    setNewAmount('');
    setNewIcon('work');
    setShowAddModal(false);
  };

  return (
    <section className="bg-surface-container-lowest rounded-xl p-4 sm:p-6 shadow-[0_4px_20px_rgba(15,23,42,0.05)]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-headline-sm font-headline-sm text-on-surface flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">arrow_downward</span>
          Ingresos
        </h2>
      </div>

      <div className="flex flex-col gap-4">
        {incomes && incomes.map((inc) => (
          <div
            key={inc.id}
            className="flex justify-between items-center p-3 sm:p-4 bg-surface rounded-lg border border-surface-container-high hover:bg-surface-container-low transition-colors cursor-pointer group w-full gap-3"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex-shrink-0 flex items-center justify-center">
                <span className="material-symbols-outlined">{inc.icon || 'work'}</span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-label-md font-medium text-on-surface break-words leading-tight">{inc.name}</h3>
                {inc.description && (
                  <p className="text-label-sm font-bold text-on-surface-variant break-words leading-snug mt-0.5">
                    {inc.description}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1 sm:gap-3 flex-shrink-0">
              <span className="text-body-md text-primary font-bold whitespace-nowrap">
                +{formatCurrency(inc.amount)}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenEdit(inc);
                  }}
                  className="text-on-surface-variant hover:bg-surface-container-high p-1 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                  title="Editar Ingreso"
                >
                  <span className="material-symbols-outlined text-[18px]">edit</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onDeleteIncome) {
                      onDeleteIncome(inc); // Request custom popup deletion
                    }
                  }}
                  className="text-error hover:bg-error-container/20 p-1 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                  title="Eliminar Ingreso"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Botón Añadir Ingreso */}
        <button
          onClick={() => setShowAddModal(true)}
          className="w-full py-4 rounded-xl border-2 border-dashed border-outline-variant bg-surface hover:bg-surface-container-low hover:border-primary transition-all cursor-pointer flex flex-col items-center justify-center group"
        >
          <div className="w-10 h-10 rounded-full bg-surface-container group-hover:bg-primary-container text-on-surface-variant group-hover:text-primary flex items-center justify-center transition-colors mb-2">
            <span className="material-symbols-outlined text-[24px]">add</span>
          </div>
          <span className="text-label-md font-label-md text-on-surface-variant group-hover:text-primary transition-colors">
            Nuevo Ingreso
          </span>
        </button>
      </div>

      {/* Modal para añadir ingreso personalizado */}
      {showAddModal && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl max-w-md w-full p-6 shadow-2xl border border-outline-variant animate-fade-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-headline-sm text-on-surface">Nuevo Ingreso</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-on-surface-variant hover:bg-surface-container-low p-1 rounded-full transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              {/* Vista previa del icono en tiempo real */}
              <div className="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl border border-outline-variant/30">
                <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shadow-inner">
                  <span className="material-symbols-outlined text-[28px]">{newIcon}</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Vista Previa</span>
                  <span className="text-body-md font-semibold text-on-surface truncate">
                    {newName || 'Nuevo Ingreso'}
                  </span>
                  <span className="text-xs text-primary font-medium">
                    +{formatCurrency(parseFloat(newAmount) || 0.00)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Nombre del Ingreso</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Nómina Alex, Venta Wallapop..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2.5 text-body-md text-on-surface focus:border-primary outline-none transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Descripción (Opcional)</label>
                <input
                  type="text"
                  placeholder="Ej: Salario mensual, Ingreso extra..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2.5 text-body-md text-on-surface focus:border-primary outline-none transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Cantidad (€)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2.5 text-body-md text-on-surface focus:border-primary outline-none transition-colors"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Selecciona un Icono</label>
                <div className="grid grid-cols-4 gap-2 max-h-[120px] overflow-y-auto p-1.5">
                  {INCOME_PRESET_ICONS.map((icon) => (
                    <button
                      key={icon.name}
                      type="button"
                      onClick={() => setNewIcon(icon.name)}
                      className={`p-2 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${
                        newIcon === icon.name
                          ? 'border-primary bg-primary/10 text-primary font-medium shadow-sm scale-[1.03]'
                          : 'border-outline-variant/40 bg-surface hover:bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">{icon.name}</span>
                      <span className="text-[10px] truncate max-w-full font-medium">{icon.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 w-full bg-primary text-on-primary py-3.5 rounded-lg text-label-md font-bold hover:bg-on-primary-fixed-variant transition-colors shadow-sm active:scale-[0.99] transition-transform"
              >
                Crear Ingreso
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal de edición de ingresos */}
      {editingIncome && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl max-w-md w-full p-6 shadow-2xl border border-outline-variant animate-fade-in">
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
              {/* Vista previa en tiempo real */}
              <div className="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl border border-outline-variant/30">
                <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shadow-inner">
                  <span className="material-symbols-outlined text-[28px]">{editIcon}</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Vista Previa</span>
                  <span className="text-body-md font-semibold text-on-surface truncate">
                    {editName || 'Ingreso'}
                  </span>
                  <span className="text-xs text-primary font-medium">
                    +{formatCurrency(parseFloat(editAmount) || 0.00)}
                  </span>
                </div>
              </div>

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

              <div className="flex flex-col gap-2">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Selecciona un Icono</label>
                <div className="grid grid-cols-4 gap-2 max-h-[120px] overflow-y-auto p-1.5">
                  {INCOME_PRESET_ICONS.map((icon) => (
                    <button
                      key={icon.name}
                      type="button"
                      onClick={() => setEditIcon(icon.name)}
                      className={`p-2 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${
                        editIcon === icon.name
                          ? 'border-primary bg-primary/10 text-primary font-medium shadow-sm scale-[1.03]'
                          : 'border-outline-variant/40 bg-surface hover:bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">{icon.name}</span>
                      <span className="text-[10px] truncate max-w-full font-medium">{icon.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (onDeleteIncome) {
                      onDeleteIncome(editingIncome); // Request custom popup deletion
                    }
                    setEditingIncome(null);
                  }}
                  className="flex-1 bg-error-container text-on-error-container border border-error/20 py-3.5 rounded-lg text-label-md font-bold hover:bg-error hover:text-white transition-colors cursor-pointer"
                >
                  Eliminar
                </button>
                <button
                  type="submit"
                  className="flex-[2] bg-primary text-on-primary py-3.5 rounded-lg text-label-md font-bold hover:bg-on-primary-fixed-variant transition-colors cursor-pointer"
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
