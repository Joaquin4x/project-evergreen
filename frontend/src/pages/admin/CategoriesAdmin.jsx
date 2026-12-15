import { useEffect, useMemo, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  MAX_CATEGORIES_ON_HOME,
} from "../../services/categoryService";
import { getAllProductsAdmin } from "../../services/productService";
import { apiErrorMessage } from "../../services/orderService";

import AdminModal from "../../components/admin/AdminModal";
import CategoryTable from "../../components/admin/CategoryTable.jsx";
import CategoryForm from "../../components/admin/CategoryForm.jsx";

function CategoriesAdmin() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadState, setLoadState] = useState({ loading: true, error: "" });
  const [reloadKey, setReloadKey] = useState(0);

  // Modal abierto: { category } (null = nueva).
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getCategories(), getAllProductsAdmin()])
      .then(([categoryData, productData]) => {
        if (cancelled) return;
        setCategories(categoryData);
        setProducts(productData);
        setLoadState({ loading: false, error: "" });
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadState({ loading: false, error: apiErrorMessage(err, "No pudimos cargar las categorías.") });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const rows = useMemo(
    () =>
      categories
        .map((category) => ({
          ...category,
          productCount: products.filter((p) => p.categoryId === category.id).length,
          activeCount: products.filter((p) => p.categoryId === category.id && p.active).length,
        }))
        .sort((a, b) => Number(b.showOnHome) - Number(a.showOnHome) || a.name.localeCompare(b.name, "es")),
    [categories, products],
  );

  const onHome = rows.filter((category) => category.showOnHome);
  // Marcadas para la home pero sin productos a la venta: no se ven.
  const hiddenOnHome = onHome.filter((category) => category.activeCount === 0);

  function openModal(category) {
    setModalError("");
    setModal({ category });
  }

  async function handleSave(data) {
    const editing = modal.category;
    setSaving(true);
    setModalError("");
    try {
      if (editing) {
        const updated = await updateCategory(editing.id, data);
        setCategories((current) => current.map((c) => (c.id === updated.id ? updated : c)));
      } else {
        const created = await createCategory(data);
        setCategories((current) => [...current, created]);
      }
      setModal(null);
      setNotice({ text: editing ? "Categoría actualizada." : "Categoría creada.", error: false });
    } catch (err) {
      setModalError(apiErrorMessage(err, "No pudimos guardar la categoría."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category) {
    if (!window.confirm(`¿Eliminar la categoría "${category.name}"? No se puede deshacer.`)) return;
    try {
      await deleteCategory(category.id);
      setCategories((current) => current.filter((c) => c.id !== category.id));
      setNotice({ text: "Categoría eliminada.", error: false });
    } catch (err) {
      setNotice({ text: apiErrorMessage(err, "No pudimos eliminar la categoría."), error: true });
    }
  }

  const editing = modal?.category;
  const otherOnHome = onHome.filter((c) => c.id !== editing?.id).length;

  return (
    <div className="min-h-screen bg-[#101511] px-4 py-8 text-left text-[#F3EFE6] sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-widest text-[#C7A15A]">Panel de Administración</p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Categorías</h1>
            <p className="mt-2 text-[#B8B3A7]">
              Agrupan los productos en el catálogo. Elegí cuáles aparecen en la página de inicio.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              aria-label="Recargar categorías"
              className="rounded-xl border border-[#C7A15A]/20 p-3 text-[#B8B3A7] transition hover:border-[#C7A15A]/50 hover:text-[#C7A15A]"
            >
              <RefreshCw size={20} />
            </button>
            <button
              type="button"
              onClick={() => openModal(null)}
              className="flex items-center gap-2 rounded-xl bg-[#C7A15A] px-5 py-3 font-semibold text-[#101511] transition hover:bg-[#d6b36b]"
            >
              <Plus size={20} />
              Nueva categoría
            </button>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#182018] p-5 shadow-lg shadow-black/30">
            <p className="text-sm text-[#B8B3A7]">Total</p>
            <p className="mt-1 text-3xl font-bold text-[#C7A15A]">{categories.length}</p>
          </div>
          <div className="rounded-2xl bg-[#182018] p-5 shadow-lg shadow-black/30">
            <p className="text-sm text-[#B8B3A7]">En la home</p>
            <p className="mt-1 text-3xl font-bold text-[#C7A15A]">
              {onHome.length} de {MAX_CATEGORIES_ON_HOME}
            </p>
          </div>
        </div>

        {hiddenOnHome.length > 0 && (
          <p className="mb-4 rounded-xl bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
            {hiddenOnHome.map((c) => c.name).join(", ")}{" "}
            {hiddenOnHome.length === 1 ? "está marcada" : "están marcadas"} para la home pero no{" "}
            {hiddenOnHome.length === 1 ? "tiene" : "tienen"} productos a la venta, así que no se ve.
          </p>
        )}

        {notice && (
          <p
            role={notice.error ? "alert" : "status"}
            className={`mb-4 rounded-xl px-4 py-3 text-sm ${
              notice.error ? "bg-red-400/10 text-red-200" : "bg-emerald-400/10 text-emerald-200"
            }`}
          >
            {notice.text}
          </p>
        )}

        <div className="overflow-hidden rounded-2xl bg-[#182018] shadow-lg shadow-black/30">
          {loadState.loading ? (
            <p className="p-10 text-center text-[#B8B3A7]">Cargando categorías…</p>
          ) : loadState.error ? (
            <div className="p-10 text-center">
              <p className="text-red-200">{loadState.error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className="mt-4 text-[#C7A15A] underline-offset-4 hover:underline"
              >
                Reintentar
              </button>
            </div>
          ) : (
            <CategoryTable categories={rows} onEdit={openModal} onDelete={handleDelete} />
          )}
        </div>
      </div>

      <AdminModal
        isOpen={modal !== null}
        title={editing ? `Editar ${editing.name}` : "Nueva categoría"}
        onClose={() => setModal(null)}
      >
        {modal !== null && (
          <CategoryForm
            key={editing?.id ?? "new"}
            category={editing}
            homeFull={otherOnHome >= MAX_CATEGORIES_ON_HOME}
            saving={saving}
            serverError={modalError}
            onSave={handleSave}
            onCancel={() => setModal(null)}
          />
        )}
      </AdminModal>
    </div>
  );
}

export default CategoriesAdmin;
