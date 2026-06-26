import React, { useState } from 'react';

export default function ExpenseCategories({ categories, onAddCategory }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatLimit, setNewCatLimit] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('local_mall');

  const defaultCategories = [
    { id: 1, name: 'Vacas Navidad', amount: 850.00, percentage: 15, progress: 80, icon: 'flight_takeoff' },
    { id: 2, name: 'Salir / Restaurantes', amount: 320.00, percentage: 8, progress: 65, icon: 'restaurant' },
    { id: 3, name: 'Gasolina', amount: 180.50, percentage: 5, progress: 45, icon: 'local_gas_station' },
    { id: 4, name: 'DAZN', amount: 29.99, percentage: 2, progress: 90, icon: 'live_tv' }
  ];

  const items = categories || defaultCategories;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(val);
  };

  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (!newCatName || !newCatLimit) return;

    if (onAddCategory) {
      onAddCategory({
        name: newCatName,
        limit: parseFloat(newCatLimit),
        icon: newCatIcon
      });
    }

    // Reset and close
    setNewCatName('');
    setNewCatLimit('');
    setNewCatIcon('local_mall');
    setShowAddModal(false);
  };

  return (
    <section className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_4px_20px_rgba(15,23,42,0.05)] h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-headline-sm font-headline-sm text-on-surface flex items-center gap-2">
          <span className="material-symbols-outlined text-secondary-container">category</span>
          Gastos por Categoría
        </h2>
        <button className="text-primary text-label-sm font-label-sm hover:underline">Editar</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((cat) => (
          <div
            key={cat.id}
            className="p-4 rounded-xl border border-surface-container-high bg-surface hover:shadow-md transition-all cursor-pointer relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-secondary-container opacity-0 group-hover:opacity-[0.03] transition-opacity"></div>
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
                <span className="material-symbols-outlined">{cat.icon || 'payments'}</span>
              </div>
              <span className="text-label-sm font-label-sm px-2 py-1 bg-surface-container rounded-md text-on-surface-variant">
                {cat.percentage}%
              </span>
            </div>
            <h3 className="text-label-md font-label-md text-on-surface mb-1">{cat.name}</h3>
            <p className="text-headline-sm font-headline-sm text-on-surface">{formatCurrency(cat.amount)}</p>

            {/* Barra de Progreso */}
            <div className="w-full h-1.5 bg-surface-container-high rounded-full mt-4 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  cat.progress >= 90 ? 'bg-error' : 'bg-secondary-container'
                }`}
                style={{ width: `${Math.min(cat.progress, 100)}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-on-surface-variant mt-2 text-right">
              {cat.progress}% del presupuesto
            </p>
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
          <div className="bg-surface-container-lowest rounded-xl max-w-sm w-full p-6 shadow-2xl border border-outline-variant animate-fade-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-headline-sm text-on-surface">Nueva Categoría</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-on-surface-variant hover:bg-surface-container-low p-1 rounded-full"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateCategory} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Nombre</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Gimnasio, Alquiler..."
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2.5 text-body-md text-on-surface focus:border-primary outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Límite mensual (€)</label>
                <input
                  type="number"
                  required
                  placeholder="500"
                  value={newCatLimit}
                  onChange={(e) => setNewCatLimit(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2.5 text-body-md text-on-surface focus:border-primary outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Icono</label>
                <select
                  value={newCatIcon}
                  onChange={(e) => setNewCatIcon(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-2.5 text-body-md text-on-surface focus:border-primary outline-none"
                >
                  <option value="fitness_center">Gimnasio (fitness_center)</option>
                  <option value="shopping_bag">Compras (shopping_bag)</option>
                  <option value="home">Hogar (home)</option>
                  <option value="school">Educación (school)</option>
                  <option value="medical_services">Salud (medical_services)</option>
                  <option value="directions_car">Transporte (directions_car)</option>
                  <option value="local_dining">Comida (local_dining)</option>
                  <option value="airplane_ticket">Viajes (airplane_ticket)</option>
                </select>
              </div>

              <button
                type="submit"
                className="mt-2 w-full bg-primary text-on-primary py-3 rounded-lg text-label-md font-bold hover:bg-on-primary-fixed-variant transition-colors"
              >
                Crear Categoría
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
