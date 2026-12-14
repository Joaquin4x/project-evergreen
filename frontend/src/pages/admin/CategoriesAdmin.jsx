import { useEffect, useState } from "react";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/categoryService";

import CategoryTable from "../../components/admin/CategoryTable.jsx";
import CategoryForm from "../../components/admin/CategoryForm.jsx";

function CategoriesAdmin() {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.error("Error cargando categorías", error);
    }
  };

  const handleCreate = () => {
    setSelectedCategory(null);
    setShowForm(true);
  };

  const handleEdit = (category) => {
    setSelectedCategory(category);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "¿Seguro que desea eliminar esta categoría?",
    );

    if (!confirmDelete) return;

    try {
      await deleteCategory(id);
      await loadCategories();
    } catch (error) {
      console.error(error);
    }
  };

  const handleSave = async (category) => {
    try {
      if (category.id) {
        await updateCategory(category.id, category);
      } else {
        await createCategory(category);
      }

      setShowForm(false);
      setSelectedCategory(null);
      await loadCategories();
    } catch (error) {
      console.error(error);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setSelectedCategory(null);
  };
return (
  <div className="min-h-screen bg-[#101511] px-8 py-10 text-[#F3EFE6]">

    <div className="mx-auto max-w-7xl">

      {/* Header */}

      <div className="mb-10 flex items-center justify-between">

        <div>
          <p className="text-sm uppercase tracking-widest text-[#C7A15A]">
            Panel de Administración
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Gestión de Categorías
          </h1>

          <p className="mt-2 text-gray-400">
            Administrá las categorías disponibles para los productos de
            Natural Chill.
          </p>
        </div>

        <button
          onClick={handleCreate}
          className="
            rounded-xl
            bg-[#C7A15A]
            px-6
            py-3
            font-semibold
            text-[#101511]
            transition-all
            duration-300
            hover:scale-105
            hover:bg-[#d6b36b]
          "
        >
          + Nueva categoría
        </button>

      </div>

      {/* Estadísticas */}

      <div className="mb-8 grid gap-6 md:grid-cols-3">

        <div className="rounded-2xl bg-[#182018] p-6 shadow-lg shadow-black/30">
          <p className="text-gray-400">Total categorías</p>

          <h2 className="mt-2 text-4xl font-bold text-[#C7A15A]">
            {categories.length}
          </h2>
        </div>

      </div>

      {/* Tabla */}

      <div className="rounded-2xl bg-[#182018] p-6 shadow-lg shadow-black/30">

        <CategoryTable
          categories={categories}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

      </div>

      {/* Modal */}

      {showForm && (
        <CategoryForm
          category={selectedCategory}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}

    </div>

  </div>
);
}

export default CategoriesAdmin;
