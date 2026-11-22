import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { money } from '../utils/format';

const qtyButton =
  'h-8 w-8 rounded-md border border-slate-300 text-lg leading-none hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent';

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/cart')
      .then(setCart)
      .catch((err) => setError(err.message));
  }, []);

  // Toda alteração devolve o carrinho atualizado, com o total recalculado no servidor
  async function run(request) {
    setError('');
    setBusy(true);
    try {
      setCart(await request());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function changeQuantity(item, quantity) {
    run(() => api(`/cart/items/${item.productId}`, { method: 'PUT', body: { quantity } }));
  }

  function removeItem(item) {
    run(() => api(`/cart/items/${item.productId}`, { method: 'DELETE' }));
  }

  function clearCart() {
    if (window.confirm('Remover todos os itens do carrinho?')) {
      run(() => api('/cart', { method: 'DELETE' }));
    }
  }

  if (!cart) {
    return error ? (
      <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>
    ) : (
      <p className="text-slate-500">Carregando...</p>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="rounded-lg bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-semibold">Seu carrinho está vazio</h1>
        <Link to="/" className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline">
          Ver produtos
        </Link>
      </div>
    );
  }

  const hasUnavailable = cart.items.some((item) => !item.available);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Carrinho</h1>

      {error && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <ul className="space-y-3">
        {cart.items.map((item) => (
          <li
            key={item.productId}
            className="flex flex-wrap items-center gap-4 rounded-lg bg-white p-4 shadow-sm"
          >
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.name} className="h-16 w-16 rounded-md bg-slate-50 object-contain" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-md bg-indigo-50 text-xl font-bold text-indigo-300">
                {item.name.charAt(0)}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <Link to={`/products/${item.productId}`} className="font-semibold hover:underline">
                {item.name}
              </Link>
              <p className="text-sm text-slate-500">{money(item.price)} cada</p>
              {!item.available && (
                <p className="mt-1 text-sm text-red-600">
                  Estoque insuficiente (disponível: {item.stock}). Ajuste a quantidade ou remova o item.
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                className={qtyButton}
                disabled={busy || item.quantity <= 1}
                onClick={() =>
                  changeQuantity(item, Math.max(1, Math.min(item.quantity - 1, item.stock)))
                }
                aria-label="Diminuir quantidade"
              >
                −
              </button>
              <span className="w-8 text-center font-medium">{item.quantity}</span>
              <button
                className={qtyButton}
                disabled={busy || item.quantity >= item.stock}
                onClick={() => changeQuantity(item, item.quantity + 1)}
                aria-label="Aumentar quantidade"
              >
                +
              </button>
            </div>

            <p className="w-28 text-right font-semibold">{money(item.subtotal)}</p>

            <button
              onClick={() => removeItem(item)}
              disabled={busy}
              className="text-sm font-medium text-red-600 hover:underline disabled:opacity-40"
            >
              Remover
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-4 shadow-sm">
        <button
          onClick={clearCart}
          disabled={busy}
          className="text-sm font-medium text-slate-500 hover:underline disabled:opacity-40"
        >
          Esvaziar carrinho
        </button>

        <div className="flex flex-wrap items-center gap-4">
          <p className="text-lg">
            Total: <span className="text-2xl font-bold text-indigo-600">{money(cart.total)}</span>
          </p>

          {hasUnavailable ? (
            <button
              disabled
              className="rounded-md bg-indigo-600 px-5 py-2 text-sm font-medium text-white opacity-40"
            >
              Finalizar compra
            </button>
          ) : (
            <Link
              to="/checkout"
              className="rounded-md bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Finalizar compra
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}