import React, { useState, useRef, useEffect } from 'react';

const LIST_COLORS = [
  {
    id: 'default',
    label: 'Por defecto',
    swatch: 'bg-slate-400 dark:bg-slate-500',
    card: 'bg-surface-container-low dark:bg-surface-container border-outline-variant/30 dark:border-outline-variant/20',
    headerBorder: 'border-outline-variant/20'
  },
  {
    id: 'blue',
    label: 'Azul',
    swatch: 'bg-blue-500',
    card: 'bg-blue-50/90 dark:bg-blue-950/35 border-blue-200/80 dark:border-blue-800/40',
    headerBorder: 'border-blue-200/60 dark:border-blue-800/35'
  },
  {
    id: 'emerald',
    label: 'Verde',
    swatch: 'bg-emerald-500',
    card: 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200/80 dark:border-emerald-800/40',
    headerBorder: 'border-emerald-200/60 dark:border-emerald-800/35'
  },
  {
    id: 'amber',
    label: 'Ámbar',
    swatch: 'bg-amber-500',
    card: 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-200/80 dark:border-amber-800/40',
    headerBorder: 'border-amber-200/60 dark:border-amber-800/35'
  },
  {
    id: 'rose',
    label: 'Rosa',
    swatch: 'bg-rose-500',
    card: 'bg-rose-50/90 dark:bg-rose-950/35 border-rose-200/80 dark:border-rose-800/40',
    headerBorder: 'border-rose-200/60 dark:border-rose-800/35'
  },
  {
    id: 'purple',
    label: 'Morado',
    swatch: 'bg-purple-500',
    card: 'bg-purple-50/90 dark:bg-purple-950/35 border-purple-200/80 dark:border-purple-800/40',
    headerBorder: 'border-purple-200/60 dark:border-purple-800/35'
  },
  {
    id: 'teal',
    label: 'Turquesa',
    swatch: 'bg-teal-500',
    card: 'bg-teal-50/90 dark:bg-teal-950/35 border-teal-200/80 dark:border-teal-800/40',
    headerBorder: 'border-teal-200/60 dark:border-teal-800/35'
  }
];

export default function ShoppingListCard({
  list,
  autoEditTitle = false,
  onAutoEditConsumed,
  onUpdateTitle,
  onUpdateColor,
  onRequestDeleteList,
  onAddItem,
  onToggleItem,
  onUpdateItemText,
  onUpdateItemQuantity,
  onRequestDeleteItem,
  onClearCompleted
}) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(list.title);
  const [menuOpen, setMenuOpen] = useState(false);
  const [colorPickerOpen, setColorPickerOpen] = useState(false);

  const [newItemText, setNewItemText] = useState('');
  const [newItemQuantity, setNewItemQuantity] = useState(1);
  const [editingItemId, setEditingItemId] = useState(null);
  const [editingItemDraft, setEditingItemDraft] = useState('');

  const titleInputRef = useRef(null);
  const itemEditInputRef = useRef(null);
  const newItemInputRef = useRef(null);
  const menuRef = useRef(null);
  const colorPickerRef = useRef(null);

  // Sync local draft if parent updates title externally
  useEffect(() => {
    if (!isEditingTitle) {
      setTitleDraft(list.title);
    }
  }, [list.title, isEditingTitle]);

  // Trigger title edit automatically when a new list is created
  useEffect(() => {
    if (autoEditTitle) {
      setTitleDraft(list.title);
      setIsEditingTitle(true);
      if (onAutoEditConsumed) {
        onAutoEditConsumed();
      }
    }
  }, [autoEditTitle, list.title, onAutoEditConsumed]);

  // Focus & select title input when entering edit mode
  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  // Focus item input when editing an individual item
  useEffect(() => {
    if (editingItemId && itemEditInputRef.current) {
      itemEditInputRef.current.focus();
      itemEditInputRef.current.select();
    }
  }, [editingItemId]);

  // Close dropdown menu and color picker when clicking outside
  useEffect(() => {
    if (!menuOpen && !colorPickerOpen) return;
    const handleClickOutside = (e) => {
      if (menuOpen && menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      if (colorPickerOpen && colorPickerRef.current && !colorPickerRef.current.contains(e.target)) {
        setColorPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [menuOpen, colorPickerOpen]);

  const startEditingTitle = () => {
    setTitleDraft(list.title);
    setIsEditingTitle(true);
    setMenuOpen(false);
  };

  const saveTitle = () => {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== list.title) {
      onUpdateTitle(list.id, trimmed);
    } else {
      setTitleDraft(list.title);
    }
    setIsEditingTitle(false);
  };

  const handleTitleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveTitle();
    } else if (e.key === 'Escape') {
      setTitleDraft(list.title);
      setIsEditingTitle(false);
    }
  };

  const handleCreateItem = (e) => {
    e.preventDefault();
    const trimmed = newItemText.trim();
    if (!trimmed) return;
    onAddItem(list.id, trimmed, newItemQuantity);
    setNewItemText('');
    setNewItemQuantity(1);
    if (newItemInputRef.current) {
      newItemInputRef.current.focus();
    }
  };

  const startEditingItem = (item) => {
    setEditingItemId(item.id);
    setEditingItemDraft(item.text);
  };

  const saveEditingItem = (itemId) => {
    const trimmed = editingItemDraft.trim();
    const original = list.items.find((i) => i.id === itemId);
    if (trimmed && original && trimmed !== original.text) {
      onUpdateItemText(list.id, itemId, trimmed);
    }
    setEditingItemId(null);
    setEditingItemDraft('');
  };

  const handleItemEditKeyDown = (e, itemId) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveEditingItem(itemId);
    } else if (e.key === 'Escape') {
      setEditingItemId(null);
      setEditingItemDraft('');
    }
  };

  const items = list.items || [];
  const completedCount = items.filter((i) => i.completed).length;
  const progressPercent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;
  const orderedItems = [...items].sort(
    (a, b) => Number(Boolean(a.completed)) - Number(Boolean(b.completed))
  );
  const activeColor = LIST_COLORS.find((c) => c.id === list.color) || LIST_COLORS[0];

  return (
    <section className={`rounded-[28px] border ambient-shadow overflow-visible transition-colors ${activeColor.card}`}>
      {/* Cabecera de la tarjeta con título editable, contador, selector de color y menú de opciones */}
      <div className={`flex items-center justify-between gap-2 px-6 py-4 border-b ${activeColor.headerBorder}`}>
        <div className="flex-1 min-w-0 flex items-center gap-2">
          {isEditingTitle ? (
            <input
              ref={titleInputRef}
              type="text"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={handleTitleKeyDown}
              maxLength={60}
              aria-label="Título de la lista"
              className="w-full bg-surface-container-lowest dark:bg-surface border border-primary rounded-xl px-3 py-1 text-headline-sm font-bold text-on-surface outline-none shadow-xs"
            />
          ) : (
            <>
              <button
                type="button"
                onClick={startEditingTitle}
                title="Pulsa para editar el título de la lista"
                className="group/title flex items-center gap-2 min-w-0 text-left cursor-pointer rounded-lg py-0.5 focus:outline-none"
              >
                <h2 className="text-headline-sm font-bold text-on-surface group-hover/title:text-primary transition-colors truncate">
                  {list.title}
                </h2>
                <span className="material-symbols-outlined text-[18px] text-outline opacity-60 group-hover/title:opacity-100 group-hover/title:text-primary transition-all shrink-0">
                  edit
                </span>
              </button>
              {items.length > 0 && (
                <span
                  className="shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full bg-surface-container-lowest/90 dark:bg-surface/80 text-on-surface-variant border border-outline-variant/25 tabular-nums"
                  title={`${completedCount} de ${items.length} completados`}
                >
                  {completedCount}/{items.length}
                </span>
              )}
            </>
          )}
        </div>

        {/* Selector de color + Menú de tres puntos (⋯) */}
        <div className="flex items-center gap-1 shrink-0">
          <div className="relative" ref={colorPickerRef}>
            <button
              type="button"
              onClick={() => {
                setColorPickerOpen((prev) => !prev);
                setMenuOpen(false);
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-surface-container-high/70 transition-colors cursor-pointer"
              title="Cambiar color de la lista"
              aria-label="Cambiar color de la lista"
            >
              <span
                className={`w-4 h-4 rounded-full ${activeColor.swatch} ring-2 ring-surface-container-lowest dark:ring-surface shadow-xs`}
              />
            </button>

            {colorPickerOpen && (
              <div className="absolute right-0 top-10 z-30 bg-surface-container-lowest dark:bg-surface rounded-2xl shadow-xl border border-outline-variant/25 p-2.5 flex items-center gap-2 animate-fade-in">
                {LIST_COLORS.map((colorOption) => {
                  const isSelected = activeColor.id === colorOption.id;
                  return (
                    <button
                      key={colorOption.id}
                      type="button"
                      onClick={() => {
                        onUpdateColor?.(list.id, colorOption.id);
                        setColorPickerOpen(false);
                      }}
                      title={colorOption.label}
                      aria-label={`Color ${colorOption.label}`}
                      className={`w-6 h-6 rounded-full ${colorOption.swatch} transition-transform cursor-pointer hover:scale-110 flex items-center justify-center ${
                        isSelected ? 'ring-2 ring-offset-2 ring-primary dark:ring-offset-surface scale-110' : ''
                      }`}
                    >
                      {isSelected && (
                        <span className="material-symbols-outlined text-[14px] text-white font-bold leading-none">
                          check
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setColorPickerOpen(false);
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container-high/70 transition-colors cursor-pointer"
              title="Opciones de la lista"
              aria-label="Opciones de la lista"
            >
              <span className="material-symbols-outlined text-[22px]">more_horiz</span>
            </button>

          {menuOpen && (
            <div className="absolute right-0 top-10 z-30 w-52 bg-surface-container-lowest dark:bg-surface rounded-2xl shadow-xl border border-outline-variant/25 py-1.5 animate-fade-in">
              <button
                type="button"
                onClick={startEditingTitle}
                className="w-full px-4 py-2.5 text-left text-label-md text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">edit</span>
                Editar título
              </button>

              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onClearCompleted(list.id);
                  }}
                  className="w-full px-4 py-2.5 text-left text-label-md text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 cursor-pointer transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px] text-on-surface-variant">playlist_remove</span>
                  Borrar marcados ({completedCount})
                </button>
              )}

              <div className="my-1 border-t border-outline-variant/15" />

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onRequestDeleteList(list);
                }}
                className="w-full px-4 py-2.5 text-left text-label-md text-error hover:bg-error-container/25 flex items-center gap-2.5 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">delete</span>
                Eliminar lista
              </button>
            </div>
          )}
        </div>
        </div>
      </div>

      {/* Barra de progreso */}
      {items.length > 0 && (
        <div className="h-1 w-full bg-outline-variant/20 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              completedCount === items.length ? 'bg-emerald-500' : 'bg-primary'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}

      {/* Cuerpo de la tarjeta: ítems con checkbox circular + botón punteado inferior */}
      <div className="p-4 sm:p-5 flex flex-col gap-3">
        {orderedItems.map((item) => {
          const isEditingThisItem = editingItemId === item.id;
          const itemQuantity = Math.max(1, Number(item.quantity) || 1);

          return (
            <div
              key={item.id}
              className="bg-surface-container-lowest dark:bg-surface rounded-2xl px-4 py-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] border border-outline-variant/15 flex items-center gap-3.5 transition-all"
            >
              {/* Checkbox circular estilo referencia */}
              <button
                type="button"
                onClick={() => onToggleItem(list.id, item.id, !item.completed)}
                aria-label={item.completed ? `Desmarcar ${item.text}` : `Marcar ${item.text}`}
                className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center transition-all duration-150 cursor-pointer active:scale-90 ${
                  item.completed
                    ? 'bg-[#0a66ff] dark:bg-primary-container border-2 border-[#0a66ff] dark:border-primary-container text-white shadow-xs'
                    : 'border-2 border-outline-variant hover:border-primary bg-transparent'
                }`}
              >
                {item.completed && (
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    className="w-3.5 h-3.5 stroke-current"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
                  </svg>
                )}
              </button>

              {/* Texto del producto o edición inline */}
              <div className="flex-1 min-w-0">
                {isEditingThisItem ? (
                  <input
                    ref={itemEditInputRef}
                    type="text"
                    value={editingItemDraft}
                    onChange={(e) => setEditingItemDraft(e.target.value)}
                    onBlur={() => saveEditingItem(item.id)}
                    onKeyDown={(e) => handleItemEditKeyDown(e, item.id)}
                    maxLength={120}
                    className="w-full bg-surface-container-low dark:bg-surface-container border border-primary rounded-lg px-2.5 py-1 text-body-md text-on-surface outline-none"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => onToggleItem(list.id, item.id, !item.completed)}
                    className={`w-full text-left text-body-md leading-snug break-words cursor-pointer transition-colors ${
                      item.completed
                        ? 'line-through text-outline'
                        : 'text-on-surface font-medium'
                    }`}
                  >
                    {item.text}
                  </button>
                )}
              </div>

              {/* Cantidad y acciones individuales del producto */}
              {!isEditingThisItem && (
                <div className="flex items-center gap-1 shrink-0">
                  <div className="flex items-center gap-0.5 bg-surface-container-low/80 dark:bg-surface-container rounded-full px-1 py-0.5 border border-outline-variant/20">
                    <button
                      type="button"
                      onClick={() => onUpdateItemQuantity?.(list.id, item.id, Math.max(1, itemQuantity - 1))}
                      disabled={itemQuantity <= 1}
                      className="w-6 h-6 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-high/70 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer text-xs font-bold"
                      title="Reducir cantidad"
                      aria-label={`Reducir cantidad de ${item.text}`}
                    >
                      −
                    </button>
                    <span className="min-w-[1.25rem] text-center text-[13px] font-black text-on-surface tabular-nums">
                      {itemQuantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateItemQuantity?.(list.id, item.id, itemQuantity + 1)}
                      className="w-6 h-6 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-high/70 transition-colors cursor-pointer text-xs font-bold"
                      title="Aumentar cantidad"
                      aria-label={`Aumentar cantidad de ${item.text}`}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => startEditingItem(item)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-outline hover:text-primary hover:bg-surface-container-low transition-colors cursor-pointer"
                    title="Editar producto"
                    aria-label={`Editar ${item.text}`}
                  >
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDeleteItem(item)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-outline hover:text-error hover:bg-error-container/25 transition-colors cursor-pointer"
                    title="Eliminar producto"
                    aria-label={`Eliminar ${item.text}`}
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {/* Fila inferior con borde punteado para añadir nuevo producto */}
        <form
          onSubmit={handleCreateItem}
          className="mt-1 flex items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-outline-variant/70 dark:border-outline-variant/50 hover:border-primary/60 focus-within:border-primary focus-within:bg-surface-container-lowest/70 dark:focus-within:bg-surface/60 px-4 py-3 transition-all group/add"
        >
          <button
            type="submit"
            tabIndex={-1}
            aria-label="Añadir producto"
            className="w-6 h-6 rounded-full border-[1.5px] border-outline group-focus-within/add:border-primary text-outline group-focus-within/add:text-primary shrink-0 flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] leading-none">add</span>
          </button>

          <input
            ref={newItemInputRef}
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder="Añadir un producto..."
            maxLength={120}
            className="flex-1 bg-transparent text-body-md text-on-surface placeholder:text-outline outline-none min-w-0"
          />

          {newItemText.trim().length > 0 && (
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center gap-0.5 bg-surface-container-low dark:bg-surface-container rounded-full px-1 py-0.5 border border-outline-variant/25">
                <button
                  type="button"
                  onClick={() => setNewItemQuantity((q) => Math.max(1, q - 1))}
                  disabled={newItemQuantity <= 1}
                  className="w-6 h-6 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer text-xs font-bold"
                  aria-label="Reducir cantidad inicial"
                >
                  −
                </button>
                <span className="min-w-[1.25rem] text-center text-[13px] font-black text-on-surface tabular-nums">
                  {newItemQuantity}
                </span>
                <button
                  type="button"
                  onClick={() => setNewItemQuantity((q) => q + 1)}
                  className="w-6 h-6 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors cursor-pointer text-xs font-bold"
                  aria-label="Aumentar cantidad inicial"
                >
                  +
                </button>
              </div>
              <button
                type="submit"
                className="bg-primary text-on-primary hover:bg-on-primary-fixed-variant px-3 py-1 rounded-xl text-label-sm font-bold transition-all cursor-pointer active:scale-95 shrink-0"
              >
                Añadir
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
