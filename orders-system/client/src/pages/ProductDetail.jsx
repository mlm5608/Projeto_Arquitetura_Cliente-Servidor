import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { money } from '../utils/format';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [cartError, setCartError] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    api(`/products/${id}`)
      .then(setProduct)
      .catch((err) => setError(err.message));
  }, [id]);

  async function handleAdd(event) {
    event.preventDefault();
    setAdded(false);
    setCartError('');
    setAdding(true);

    try {
      await api('/cart/items', {
        method: 'POST',
        body: { productId: product.id, quantity: Number(quantity) },
      });
      setAdded(true);
    } catch (err) {
      setCartError(err.message);
    } finally {
      setAdding(false);
    }
  }

  const backLink = (
    <Link to="/" className="text-sm font-medium text-indigo-600 hover:underline">
      ← Voltar ao catálogo
    </Link>
  );

  if (error) {
    return (
      <div className="space-y-4">
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>
        {backLink}
      </div>
    );
  }

  if (!product) {
    return <p className="text-slate-500">Carregando...</p>;
  }

  const soldOut = product.stock === 0;

  return (
    <div className="space-y-4">
      {backLink}

      <div className="grid gap-6 rounded-lg bg-white p-6 shadow-sm md:grid-cols-2">
        {product.image_url ? (
          <div className="flex h-72 min-w-0 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
            <img
              src={product.image_url}
              alt={product.name}
              className="max-h-full max-w-full object-contain"
            />
          </div>
        ) : (
          <div className="flex h-72 items-center justify-center rounded-lg bg-indigo-50 text-7xl font-bold text-indigo-300">
            {product.name.charAt(0)}
          </div>
        )}

        <div className="space-y-4">
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <p className="text-3xl font-bold text-indigo-600">{money(product.price)}</p>
          <p className="text-slate-600">{product.description || 'Sem descrição.'}</p>
          <p className="text-sm text-slate-500">
            {soldOut ? 'Produto esgotado' : `Em estoque: ${product.stock}`}
          </p>

          {user?.role === 'CUSTOMER' && !soldOut && (
            <form onSubmit={handleAdd} className="flex flex-wrap items-center gap-3">
              <input
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-24 rounded-md border border-slate-300 px-3 py-2 text-sm"
                required
              />
              <button
                type="submit"
                disabled={adding}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {adding ? 'Adicionando...' : 'Adicionar ao carrinho'}
              </button>
            </form>
          )}

          {!user && !soldOut && (
            <Link
              to="/login"
              className="inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Entre para comprar
            </Link>
          )}

          {added && (
            <p className="rounded-md bg-green-50 p-3 text-sm text-green-700">
              Produto adicionado ao carrinho!{' '}
              <Link to="/cart" className="font-medium underline">
                Ver carrinho
              </Link>
            </p>
          )}
          {cartError && (
            <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{cartError}</p>
          )}
        </div>
      </div>
    </div>
  );
}