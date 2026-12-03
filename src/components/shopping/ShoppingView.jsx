import React, { useState } from 'react';
import ShoppingListCard from './ShoppingListCard';

export default function ShoppingView({
  lists = [],
  onAddList,
  onUpdateListTitle,
  onUpdateListColor,
  onDeleteList,
  onAddItem,
  onToggleItem,
  onUpdateItemText,
  onUpdateItemQuantity,
  onDeleteItem,
  onClearCompleted
}) {
  const [newlyCreatedListId, setNewlyCreatedListId] = useState(null);
  const [listToDelete, setListToDelete] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);

  const handleCreateNewList = async () => {
    const createdId = await onAddList('Nueva lista');
    if (createdId) {
      setNewlyCreatedListId(createdId);
    }
  };

  return (
    <main className="w-full max-w-5xl mx-auto px-container-padding-mobile md:px-container-padding-desktop py-8 pb-28 animate-fade-in">
      {/* Cabecera de la vista */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface uppercase tracking-tight font-black flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary text-[30px]">shopping_cart</span>
            COMPRAS
          </h1>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Pulsa sobre el título de cualquier lista para cambiarle el nombre
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreateNewList}
          className="bg-primary text-on-primary hover:bg-on-primary-fixed-variant px-4 py-2.5 rounded-xl text-label-sm font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          Nueva Lista
        </button>
      </div>

      {/* Estado vacío si el usuario eliminó todas las listas */}
      {lists.length === 0 ? (
        <div className="max-w-lg mx-auto mt-8 rounded-[28px] bg-surface-container-low dark:bg-surface-container border border-dashed border-outline-variant/50 p-8 text-center ambient-shadow">
          <div className="w-14 h-14 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[30px]">shopping_cart</span>
          </div>
          <h2 className="text-headline-sm font-bold text-on-surface mb-2">
            No tienes listas de la compra
          </h2>
          <p className="text-body-md text-on-surface-variant mb-6">
            Crea una lista para organizar tus compras del supermercado, farmacia o casa.
          </p>
          <button
            type="button"
            onClick={handleCreateNewList}
            className="bg-primary text-on-primary hover:bg-on-primary-fixed-variant px-5 py-2.5 rounded-xl text-label-md font-bold inline-flex items-center gap-2 transition-all cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            Crear primera lista
          </button>
        </div>
      ) : (
        <div
          className={
            lists.length === 1
              ? 'max-w-xl mx-auto'
              : 'grid grid-cols-1 md:grid-cols-2 gap-6 items-start'
          }
        >
          {lists.map((list) => (
            <ShoppingListCard
              key={list.id}
              list={list}
              autoEditTitle={newlyCreatedListId === list.id}
              onAutoEditConsumed={() => setNewlyCreatedListId(null)}
              onUpdateTitle={onUpdateListTitle}
              onUpdateColor={onUpdateListColor}
              onRequestDeleteList={(target) => setListToDelete(target)}
              onAddItem={onAddItem}
              onToggleItem={onToggleItem}
              onUpdateItemText={onUpdateItemText}
              onUpdateItemQuantity={onUpdateItemQuantity}
              onRequestDeleteItem={(targetItem) =>
                setItemToDelete({ listId: list.id, item: targetItem })
              }
              onClearCompleted={onClearCompleted}
            />
          ))}
        </div>
      )}

      {/* Modal de confirmación para eliminar una lista completa */}
      {listToDelete && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-surface-container-high dark:border-outline-variant/10">
            <div className="flex items-center gap-3 text-error mb-4">
              <span className="material-symbols-outlined text-[32px]">delete</span>
              <h3 className="font-bold text-headline-sm text-on-surface">Eliminar Lista</h3>
            </div>
            <p className="text-body-md text-on-surface-variant mb-6">
              ¿Estás seguro de que deseas eliminar la lista <strong>&quot;{listToDelete.title}&quot;</strong> y todos sus productos?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setListToDelete(null)}
                className="px-4 py-2 rounded-lg border border-outline-variant hover:bg-surface-container-low text-label-md font-bold text-on-surface transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetId = listToDelete.id;
                  setListToDelete(null);
                  onDeleteList(targetId);
                }}
                className="px-4 py-2 rounded-lg bg-error hover:bg-error/90 text-white text-label-md font-bold transition-colors cursor-pointer shadow-sm shadow-error/15"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal de confirmación para eliminar un producto individual */}
      {itemToDelete && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-surface-container-high dark:border-outline-variant/10">
            <div className="flex items-center gap-3 text-error mb-4">
              <span className="material-symbols-outlined text-[32px]">delete</span>
              <h3 className="font-bold text-headline-sm text-on-surface">Eliminar Producto</h3>
            </div>
            <p className="text-body-md text-on-surface-variant mb-6">
              ¿Estás seguro de que deseas eliminar <strong>&quot;{itemToDelete.item.text}&quot;</strong> de la lista?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 rounded-lg border border-outline-variant hover:bg-surface-container-low text-label-md font-bold text-on-surface transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const { listId, item } = itemToDelete;
                  setItemToDelete(null);
                  onDeleteItem(listId, item.id);
                }}
                className="px-4 py-2 rounded-lg bg-error hover:bg-error/90 text-white text-label-md font-bold transition-colors cursor-pointer shadow-sm shadow-error/15"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
