import { useParams } from "react-router-dom";

function ProductDetail() {
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-black pt-40 text-white">
      <div className="mx-auto max-w-5xl px-6">
        <h1 className="text-5xl font-bold text-green-400">
          PRODUCT DETAIL REAL
        </h1>

        <p className="mt-8 text-3xl">
          ID: {id}
        </p>
      </div>
    </div>
  );
}

export default ProductDetail;