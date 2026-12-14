function CategoryTable({ categories, onEdit, onDelete }) {
  if (categories.length === 0) {
    return (
      <div className="rounded-lg bg-white p-6 text-center shadow">
        <p className="text-gray-500">
          No hay categorías registradas.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg bg-white shadow bg-[#182018]">
      <table className="min-w-full bg-[#182018]">

        <thead className="bg-gray-100 bg-[#222B22]
text-[#C7A15A]">
          <tr>
            <th className="px-6 py-3 text-left bg-[#182018]">ID</th>
            <th className="px-6 py-3 text-left bg-[#182018]">Nombre</th>
            <th className="px-6 py-3 text-center bg-[#182018]">Acciones</th>
          </tr>
        </thead>

        <tbody>

          {categories.map((category) => (
            <tr
              key={category.id}
              className="border-t hover:bg-[#232f23]"
            >
              <td className="px-6 py-4">
                {category.id}
              </td>

              <td className="px-6 py-4">
                {category.name}
              </td>

              <td className="px-6 py-4">

                <div className="flex justify-center gap-3">

                  <button
                    onClick={() => onEdit(category)}
                    className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-[#232f23]"
                  >
                    Editar
                  </button>

                  <button
                    onClick={() => onDelete(category.id)}
                    className="rounded bg-red-600 px-4 py-2 text-white hover:bg-[#232f23]"
                  >
                    Eliminar
                  </button>

                </div>

              </td>
            </tr>
          ))}

        </tbody>

      </table>
    </div>
  );
}

export default CategoryTable;