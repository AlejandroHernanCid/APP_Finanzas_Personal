import React, { useState } from 'react';

const PRESET_ICONS = [
  { name: 'shopping_bag', label: 'Compras' },
  { name: 'local_dining', label: 'Comida' },
  { name: 'home', label: 'Hogar' },
  { name: 'directions_car', label: 'Transporte' },
  { name: 'fitness_center', label: 'Deporte' },
  { name: 'airplane_ticket', label: 'Viajes' },
  { name: 'school', label: 'Estudios' },
  { name: 'medical_services', label: 'Salud' },
  { name: 'sports_esports', label: 'Ocio' },
  { name: 'payments', label: 'Facturas' },
  { name: 'pets', label: 'Mascotas' },
  { name: 'spa', label: 'Belleza' },
  { name: 'celebration', label: 'Fiesta' },
  { name: 'work', label: 'Trabajo' },
  { name: 'wifi', label: 'Internet' },
  { name: 'live_tv', label: 'Streaming' }
];

export default function ExpenseCategories({ 
  categories, 
  onAddCategory, 
  onUpdateCategory, 
  onDeleteCategory,
  transactions = [],
  onDeleteTransactionItem
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('shopping_bag');

  const [editingCategory, setEditingCategory] = useState(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatIcon, setEditCatIcon] = useState('shopping_bag');
  const [editCatAmount, setEditCatAmount] = useState('');

  const [selectedBreakdownCategory, setSelectedBreakdownCategory] = useState(null);
  const [deleteTxConfirm, setDeleteTxConfirm] = useState(null);

  const items = categories || [];

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(date);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(val);
  };

  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (!newCatName) return;

    if (onAddCategory) {
      onAddCategory({
        name: newCatName,
        icon: newCatIcon
      });
    }

    // Reset and close
    setNewCatName('');
    setNewCatIcon('shopping_bag');
    setShowAddModal(false);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setEditCatName(cat.name);
    setEditCatIcon(cat.icon || 'payments');
    setEditCatAmount(cat.amount.toString());
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editCatName || editCatAmount === '') return;

    if (onUpdateCategory) {
      onUpdateCategory({
        ...editingCategory,
        name: editCatName,
        icon: editCatIcon,
        amount: parseFloat(editCatAmount)
      });
    }

    setEditingCategory(null);
  };

  const handleDelete = (cat) => {
    if (onDeleteCategory) {
      onDeleteCategory(cat);
    }
  };

  return (
    <section className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_4px_20px_rgba(15,23,42,0.05)] h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-headline-sm font-headline-sm text-on-surface flex items-center gap-2">
          <span className="material-symbols-outlined text-secondary-container">category</span>
          Gastos por Categoría
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((cat) => (
          <div
            key={cat.id}
            onClick={() => setSelectedBreakdownCategory(cat)}
            className="p-4 rounded-xl border border-surface-container-high bg-surface hover:shadow-md transition-all cursor-pointer relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-secondary-container opacity-0 group-hover:opacity-[0.03] transition-opacity pointer-events-none"></div>
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
                <span className="material-symbols-outlined">{cat.icon || 'payments'}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenEdit(cat);
                  }}
                  className="text-on-surface-variant hover:bg-surface-container-high p-1 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                  title="Editar Categoría"
                >
                  <span className="material-symbols-outlined text-[18px]">edit</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(cat);
                  }}
                  className="text-error hover:bg-error-container/20 p-1 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                  title="Eliminar Categoría"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                </button>
                <span className="text-xs font-bold px-2 py-1 bg-surface-container rounded-md text-on-surface-variant ml-1">
                  {cat.percentage}%
                </span>
              </div>
            </div>
            <h3 className="text-label-md font-label-md text-on-surface mb-1">{cat.name}</h3>
            <p className="text-headline-sm font-headline-sm text-on-surface">{formatCurrency(cat.amount)}</p>
          </div>
        ))}

        {/* Botón Añadir Categoría */}
        <button
          onClick={() => setShowAddModal(true)}
          className="p-4 rounded-xl border-2 border-dashed border-outline-variant bg-surface hover:bg-surface-container-low hover:border-primary transition-all cursor-pointer flex flex-col items-center justify-center min-h-[160px] group"
        >
          <div className="w-12 h-12 rounded-full bg-surface-container group-hover:bg-primary-container text-on-surface-variant group-hover:text-primary flex items-center justify-center transition-colors mb-3">
            <span className="material-symbols-outlined text-[28px]">add</span>
          </div>
          <span className="text-label-md font-label-md text-on-surface-variant group-hover:text-primary transition-colors">
            Nueva Categoría
          </span>
        </button>
      </div>

      {/* Modal para añadir categoría */}
      {showAddModal && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl max-w-md w-full p-6 shadow-2xl border border-outline-variant animate-fade-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-headline-sm text-on-surface">Nueva Categoría</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-on-surface-variant hover:bg-surface-container-low p-1 rounded-full transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateCategory} className="flex flex-col gap-4">
              {/* Vista previa del icono en tiempo real */}
              <div className="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl border border-outline-variant/30">
                <div className="w-12 h-12 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shadow-inner">
                  <span className="material-symbols-outlined text-[28px]">{newCatIcon || 'payments'}</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Vista Previa</span>
                  <span className="text-body-md font-semibold text-on-surface truncate">
                    {newCatName || 'Nueva Categoría'}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Nombre de la Categoría</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Gimnasio, Mascotas..."
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2.5 text-body-md text-on-surface focus:border-primary outline-none transition-colors"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Selecciona un Icono</label>
                <div className="grid grid-cols-4 gap-2 max-h-[170px] overflow-y-auto p-1.5">
                  {PRESET_ICONS.map((icon) => (
                    <button
                      key={icon.name}
                      type="button"
                      onClick={() => setNewCatIcon(icon.name)}
                      className={`p-2 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${
                        newCatIcon === icon.name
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
                Crear Categoría
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal para editar categoría */}
      {editingCategory && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-xl max-w-md w-full p-6 shadow-2xl border border-outline-variant">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-headline-sm text-on-surface">Editar Categoría</h3>
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                className="text-on-surface-variant hover:bg-surface-container-low p-1 rounded-full transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="flex flex-col gap-4">
              {/* Vista previa en tiempo real */}
              <div className="flex items-center gap-4 p-4 bg-surface-container-low rounded-xl border border-outline-variant/30">
                <div className="w-12 h-12 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shadow-inner">
                  <span className="material-symbols-outlined text-[28px]">{editCatIcon || 'payments'}</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Vista Previa</span>
                  <span className="text-body-md font-semibold text-on-surface truncate">
                    {editCatName || 'Categoría'}
                  </span>
                  <span className="text-xs text-outline font-medium">
                    {formatCurrency(parseFloat(editCatAmount) || 0)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Nombre de la Categoría</label>
                <input
                  type="text"
                  required
                  value={editCatName}
                  onChange={(e) => setEditCatName(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2.5 text-body-md text-on-surface focus:border-primary outline-none transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Gasto Acumulado (€)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={editCatAmount}
                  onChange={(e) => setEditCatAmount(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2.5 text-body-md text-on-surface focus:border-primary outline-none transition-colors"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Selecciona un Icono</label>
                <div className="grid grid-cols-4 gap-2 max-h-[120px] overflow-y-auto p-1.5 animate-fade-in">
                  {PRESET_ICONS.map((icon) => (
                    <button
                      key={icon.name}
                      type="button"
                      onClick={() => setEditCatIcon(icon.name)}
                      className={`p-2 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${
                        editCatIcon === icon.name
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
                    handleDelete(editingCategory);
                    setEditingCategory(null);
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

      {/* Modal para ver desglose de gastos de la categoría */}
      {selectedBreakdownCategory && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-surface-container-high max-h-[85vh] flex flex-col animate-fade-in">
            
            {/* Header del modal */}
            <div className="flex justify-between items-center pb-4 border-b border-surface-container-high">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
                  <span className="material-symbols-outlined">{selectedBreakdownCategory.icon || 'payments'}</span>
                </div>
                <div>
                  <h3 className="font-bold text-headline-sm text-on-surface">
                    {selectedBreakdownCategory.name}
                  </h3>
                  <p className="text-xs text-on-surface-variant">Desglose de gastos del mes</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBreakdownCategory(null)}
                className="text-on-surface-variant hover:bg-surface-container-low p-1.5 rounded-full transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Total acumulado */}
            <div className="my-4 p-4 bg-surface-container-low rounded-xl border border-surface-container-high flex justify-between items-center">
              <span className="text-label-md font-bold text-on-surface-variant">Total gastado</span>
              <span className="text-headline-md font-bold text-primary">
                {formatCurrency(selectedBreakdownCategory.amount)}
              </span>
            </div>

            {/* Lista de gastos individuales */}
            <div className="flex-grow overflow-y-auto pr-1 flex flex-col gap-2 min-h-0 max-h-[40vh] hide-scrollbar">
              {(() => {
                const categoryTxs = transactions.filter(
                  tx => tx.type === 'expense' && tx.category_name === selectedBreakdownCategory.name
                );
                const sumOfTxs = categoryTxs.reduce((sum, tx) => sum + Number(tx.amount), 0);
                const difference = selectedBreakdownCategory.amount - sumOfTxs;

                return (
                  <>
                    {categoryTxs.map((tx) => (
                      <div 
                        key={tx.id} 
                        className="flex justify-between items-center p-3 rounded-lg bg-surface border border-outline-variant/20 hover:border-outline-variant/40 transition-colors"
                      >
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-on-surface">
                            {tx.description || 'Gasto registrado'}
                          </span>
                          <span className="text-[10px] text-outline">
                            {formatDate(tx.created_at)}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <span className="text-label-md font-bold text-error">
                            -{formatCurrency(tx.amount)}
                          </span>
                          {onDeleteTransactionItem && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteTxConfirm(tx);
                              }}
                              className="text-outline-variant hover:text-error hover:bg-error-container/20 p-1 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                              title="Eliminar gasto"
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Mostrar diferencia de gastos iniciales si existe */}
                    {difference > 0.009 && (
                      <div className="flex justify-between items-center p-3 rounded-lg bg-surface/50 border border-outline-variant/10 italic">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-on-surface-variant">Gasto acumulado anterior</span>
                          <span className="text-[10px] text-outline">Transacciones iniciales</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-label-md font-bold text-error">
                            -{formatCurrency(difference)}
                          </span>
                          {onDeleteTransactionItem && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteTxConfirm({
                                  id: 'historical',
                                  amount: difference,
                                  category_name: selectedBreakdownCategory.name,
                                  description: 'Gasto acumulado anterior',
                                  type: 'expense'
                                });
                              }}
                              className="text-outline-variant hover:text-error hover:bg-error-container/20 p-1 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                              title="Eliminar gasto acumulado"
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {categoryTxs.length === 0 && difference <= 0.009 && (
                      <div className="text-center py-6 text-xs text-on-surface-variant font-medium">
                        No hay gastos registrados en esta categoría.
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Pop up de Confirmación de Borrado de Transacción */}
      {deleteTxConfirm && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-surface-container-high dark:border-outline-variant/10 animate-fade-in">
            <div className="flex items-center gap-3 text-error mb-4">
              <span className="material-symbols-outlined text-[32px]">delete_forever</span>
              <h3 className="font-bold text-headline-sm text-on-surface">Confirmar Eliminación</h3>
            </div>
            <p className="text-body-md text-on-surface-variant mb-6">
              ¿Estás seguro de que deseas eliminar este gasto de <strong>"{formatCurrency(deleteTxConfirm.amount)}"</strong>? Esta acción actualizará tu saldo bancario y el total de la categoría.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteTxConfirm(null)}
                className="px-4 py-2 rounded-lg border border-outline-variant hover:bg-surface-container-low text-label-md font-bold text-on-surface transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  const tx = deleteTxConfirm;
                  setDeleteTxConfirm(null);
                  if (onDeleteTransactionItem) {
                    if (tx.id === 'historical') {
                      await onDeleteTransactionItem('historical', tx.category_name, tx.amount);
                    } else {
                      await onDeleteTransactionItem(tx.id);
                    }
                    
                    setSelectedBreakdownCategory(prev => {
                      if (!prev) return null;
                      return {
                        ...prev,
                        amount: Math.max(0, prev.amount - tx.amount)
                      };
                    });
                  }
                }}
                className="px-4 py-2 rounded-lg bg-error hover:bg-error/90 text-white text-label-md font-bold transition-colors cursor-pointer shadow-sm shadow-error/15"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
