import { useEffect, useState } from "react";

function CategoryForm({ category, onSave, onCancel }) {
  const [name, setName] = useState("");

  useEffect(() => {
    if (category) {
      setName(category.name);
    } else {
      setName("");
    }
  }, [category]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("El nombre es obligatorio.");
      return;
    }

    onSave({
      id: category?.id,
      name: name.trim(),
    });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 ">

      <div className="w-full max-w-md rounded-xl bg-[#182018] p-6 shadow-xl">

        <h2 className="mb-6 text-2xl font-bold">
          {category ? "Editar Categoría" : "Nueva Categoría"}
        </h2>

        <form onSubmit={handleSubmit}>

          <div className="mb-5">
            <label className="mb-2 block font-medium">
              Nombre
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded border border-gray-300 px-4 py-2 focus:border-green-600 focus:outline-none"
              placeholder="Ingrese el nombre"
            />
          </div>

          <div className="flex justify-end gap-3">

            <button
              type="button"
              onClick={onCancel}
              className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
            >
              {category ? "Actualizar" : "Guardar"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default CategoryForm;