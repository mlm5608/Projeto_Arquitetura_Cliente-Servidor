import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { money, formatDate } from '../utils/format';
import StatusBadge from '../components/StatusBadge';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cancelingId, setCancelingId] = useState(null);

  const load = useCallback(
    () =>
      api('/orders')
        .then(setOrders)
        .catch((err) => setError(err.message)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  async function handleCancel(order) {
    if (!window.confirm(`Cancelar o pedido #${order.id}?`)) {
      return;
    }

    setError('');
    setMessage('');
    setCancelingId(order.id);

    try {
      const updated = await api(`/orders/${order.id}/cancel`, { method: 'PATCH' });
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      setMessage(`Pedido #${order.id} cancelado. Os itens voltaram ao estoque.`);
    } catch (err) {
      setError(err.message);
      load(); // atualiza a lista com o status real (ex.: o admin já confirmou)
    } finally {
      setCancelingId(null);
    }
  }

  if (!orders) {
    return error ? (
      <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>
    ) : (
      <p className="text-slate-500">Carregando...</p>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-lg bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-semibold">Você ainda não fez nenhum pedido</h1>
        <Link to="/" className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline">
          Ver produtos
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Meus pedidos</h1>

      {message && (
        <p className="mb-4 rounded-md bg-green-50 p-3 text-sm text-green-700">{message}</p>
      )}
      {error && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <ul className="space-y-4">
        {orders.map((order) => (
          <li key={order.id} className="rounded-lg bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-semibold">Pedido #{order.id}</h2>
                <p className="text-sm text-slate-500">{formatDate(order.createdAt)}</p>
              </div>
              <StatusBadge status={order.status} />
            </div>

            <ul className="mt-3 divide-y divide-slate-100 text-sm">
              {order.items.map((item) => (
                <li key={item.productId} className="flex justify-between gap-4 py-1.5">
                  <span>
                    {item.quantity}× {item.name}{' '}
                    <span className="text-slate-400">({money(item.unitPrice)} cada)</span>
                  </span>
                  <span>{money(item.subtotal)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p>
                Total: <strong>{money(order.total)}</strong>
              </p>
              {order.status === 'PENDING' && (
                <button
                  onClick={() => handleCancel(order)}
                  disabled={cancelingId === order.id}
                  className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  {cancelingId === order.id ? 'Cancelando...' : 'Cancelar pedido'}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}