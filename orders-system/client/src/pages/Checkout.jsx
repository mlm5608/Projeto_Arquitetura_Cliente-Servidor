import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { money } from '../utils/format';
import StatusBadge from '../components/StatusBadge';
import FormField from '../components/FormField';

export default function Checkout() {
  const [cart, setCart] = useState(null);
  const [profile, setProfile] = useState(null);
  const [card, setCard] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([api('/cart'), api('/auth/me')])
      .then(([cartData, profileData]) => {
        setCart(cartData);
        setProfile(profileData);
      })
      .catch((err) => setError(err.message));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const digits = card.replace(/\D/g, '');
      // Pagamento simulado: só os 4 últimos dígitos são enviados
      const created = await api('/orders', {
        method: 'POST',
        body: { cardLastDigits: digits.slice(-4) },
      });
      setOrder(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  // ---------- confirmação do pedido ----------
  if (order) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 rounded-lg bg-white p-6 shadow-sm">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700">
            ✓
          </div>
          <h1 className="text-2xl font-bold">Pedido #{order.id} realizado!</h1>
          <p className="text-sm text-slate-500">
            Pagamento aprovado (simulado). Status: <StatusBadge status={order.status} />
          </p>
        </div>

        <ul className="divide-y divide-slate-100">
          {order.items.map((item) => (
            <li key={item.productId} className="flex justify-between py-2 text-sm">
              <span>
                {item.quantity}× {item.name}
              </span>
              <span>{money(item.subtotal)}</span>
            </li>
          ))}
        </ul>

        <p className="text-right text-lg">
          Total: <strong>{money(order.total)}</strong>
        </p>

        <div className="flex flex-wrap justify-center gap-4 pt-2 text-sm font-medium">
          <Link to="/orders" className="text-indigo-600 hover:underline">
            Ver meus pedidos
          </Link>
          <Link to="/" className="text-indigo-600 hover:underline">
            Continuar comprando
          </Link>
        </div>
      </div>
    );
  }

  // ---------- carregando / erro de carga ----------
  if (!cart || !profile) {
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
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Finalizar pedido</h1>

      {error && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}{' '}
          <Link to="/cart" className="font-medium underline">
            Voltar ao carrinho
          </Link>
        </p>
      )}

      <section className="rounded-lg bg-white p-4 shadow-sm">
        <h2 className="mb-2 font-semibold">Resumo do pedido</h2>
        <ul className="divide-y divide-slate-100">
          {cart.items.map((item) => (
            <li key={item.productId} className="flex justify-between py-2 text-sm">
              <span>
                {item.quantity}× {item.name}
              </span>
              <span>{money(item.subtotal)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-right text-lg">
          Total: <strong className="text-indigo-600">{money(cart.total)}</strong>
        </p>
      </section>

      <section className="rounded-lg bg-white p-4 shadow-sm">
        <h2 className="mb-2 font-semibold">Entrega</h2>
        <p className="text-sm text-slate-600">
          CEP {profile.zip_code}, nº {profile.address_number}
          {profile.address_complement ? ` — ${profile.address_complement}` : ''}
        </p>
      </section>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg bg-white p-4 shadow-sm">
        <h2 className="font-semibold">Pagamento (simulado)</h2>
        <p className="text-sm text-slate-500">
          Nenhum dado real é enviado. Deixe em branco ou digite qualquer número. Um cartão terminado em{' '}
          <strong>0000</strong> simula pagamento recusado.
        </p>

        <FormField
          label="Número do cartão (fictício)"
          id="card"
          inputMode="numeric"
          placeholder="Ex.: 4111111111111111"
          value={card}
          onChange={(e) => setCard(e.target.value.replace(/\D/g, '').slice(0, 16))}
        />

        {hasUnavailable && (
          <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            Algum item está sem estoque suficiente.{' '}
            <Link to="/cart" className="font-medium underline">
              Ajustar carrinho
            </Link>
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || hasUnavailable}
          className="w-full rounded-md bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? 'Processando...' : 'Confirmar pagamento e finalizar pedido'}
        </button>
      </form>
    </div>
  );
}