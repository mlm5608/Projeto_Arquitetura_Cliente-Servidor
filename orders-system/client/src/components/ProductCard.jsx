import { Link } from 'react-router-dom';
import { money } from '../utils/format';

export default function ProductCard({ product }) {
  const soldOut = product.stock === 0;

  return (
    <Link
      to={`/products/${product.id}`}
      className="flex flex-col overflow-hidden rounded-lg bg-white shadow-sm transition hover:shadow-md"
    >
      {product.image_url ? (
        <div className="flex h-48 items-center justify-center bg-slate-50">
          <img
            src={product.image_url}
            alt={product.name}
            className="max-h-full max-w-full object-contain"
          />
        </div>
      ) : (
        <div className="flex h-48 items-center justify-center bg-indigo-50 text-4xl font-bold text-indigo-300">
          {product.name.charAt(0)}
        </div>
      )}

      <div className="flex flex-1 flex-col gap-1 p-4">
        <h2 className="font-semibold">{product.name}</h2>
        <p className="text-lg font-bold text-indigo-600">{money(product.price)}</p>
        {soldOut && (
          <span className="mt-auto w-fit rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
            Esgotado
          </span>
        )}
      </div>
    </Link>
  );
}