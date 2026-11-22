import { useCallback, useEffect, useState } from 'react';
import { api } from '../../services/api';
import { money, formatDate, statusLabel } from '../../utils/format';
import StatusBadge from '../../components/StatusBadge';

const FILTERS = [
  { value: '', label: 'Todos' },
  { value: 'PENDING', label: 'Pendentes' },
  { value: 'CONFIRMED', label: 'Confirmados' },
  { value: 'DELIVERED', label: 'Entregues' },
  { value: 'CANCELLED', label: 'Cancelados' },
];

// Única ação permitida ao admin em cada status (RN-07)
const NEXT_ACTION = {
  PENDING: { status: 'CONFIRMED', label: 'Confirmar pedido' },
  CONFIRMED: { status: 'DELIVERED', label: 'Marcar como entregue' },
};

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(
    () =>
      api(`/admin/orders${filter ? `?status=${filter}` : ''}`)
        .then(setOrders)
        .catch((err) => setError(err.message)),
    [filter]
  );

  useEffect(() => {
    load();
  }, [load]);

  function changeFilter(value) {
    setError('');
    setMessage('');
    setFilter(value);
  }

  async function handleAdvance(order, action) {
    setError('');
    setMessage('');
    setUpdatingId(order.id);

    try {
      await api(`/admin/orders/${order.id}/status`, {
        method: 'PATCH',
        body: { status: action.status },
      });
      setMessage(`Pedido #${order.id} agora está ${statusLabel(action.status).toLowerCase()}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      await load(); // sempre mostra o status real (o cliente pode ter cancelado nesse meio tempo)
      setUpdatingId(null);
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Pedidos recebidos</h1>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            onClick={() => changeFilter(item.value)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ${
              filter === item.value
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 shadow-sm hover:bg-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {message && <p className="mb-4 rounded-md bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      {error && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {!orders ? (
        !error && <p className="text-slate-500">Carregando...</p>
      ) : orders.length === 0 ? (
        <p className="text-slate-500">Nenhum pedido encontrado.</p>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const action = NEXT_ACTION[order.status];

            return (
              <li key={order.id} className="rounded-lg bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-semibold">Pedido #{order.id}</h2>
                    <p className="text-sm text-slate-500">{formatDate(order.createdAt)}</p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                <div className="mt-3 rounded-md bg-slate-50 p-3 text-sm text-slate-600">
                  <p className="font-medium text-slate-800">
                    {order.customer.name} · {order.customer.email}
                  </p>
                  <p>
                    Entrega: CEP {order.customer.zipCode}, nº {order.customer.addressNumber}
                    {order.customer.addressComplement ? ` — ${order.customer.addressComplement}` : ''}
                  </p>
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
                  {action ? (
                    <button
                      onClick={() => handleAdvance(order, action)}
                      disabled={updatingId === order.id}
                      className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {updatingId === order.id ? 'Atualizando...' : action.label}
                    </button>
                  ) : (
                    <span className="text-sm text-slate-400">
                      {order.status === 'CANCELLED' ? 'Cancelado pelo cliente' : 'Pedido finalizado'}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}