import { useCallback, useEffect, useState } from 'react';
import { api } from '../../services/api';
import { money } from '../../utils/format';
import ProductForm from '../../components/ProductForm';

export default function AdminProducts() {
  const [products, setProducts] = useState(null);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // null = fechado, 'new' = cadastro, objeto = edição
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(
    () =>
      api('/products/admin/list')
        .then(setProducts)
        .catch((err) => setError(err.message)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  function openForm(target) {
    setMessage('');
    setError('');
    setFormError('');
    setEditing(target);
  }

  async function handleSave(body) {
    setFormError('');
    setSaving(true);

    try {
      if (editing === 'new') {
        await api('/products', { method: 'POST', body });
        setMessage('Produto cadastrado.');
      } else {
        await api(`/products/${editing.id}`, { method: 'PUT', body });
        setMessage('Produto atualizado.');
      }
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(product) {
    const ok = window.confirm(
      `Inativar "${product.name}"? Ele deixa de aparecer no catálogo, mas o histórico de pedidos é mantido.`
    );
    if (!ok) return;

    setError('');
    setMessage('');
    try {
      await api(`/products/${product.id}`, { method: 'DELETE' });
      setMessage(`"${product.name}" inativado.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleReactivate(product) {
    setError('');
    setMessage('');
    try {
      await api(`/products/${product.id}`, {
        method: 'PUT',
        body: {
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          imageUrl: product.image_url,
          active: true,
        },
      });
      setMessage(`"${product.name}" reativado.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!products) {
    return error ? (
      <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>
    ) : (
      <p className="text-slate-500">Carregando...</p>
    );
  }

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Produtos</h1>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar produto..."
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            onClick={() => openForm('new')}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Novo produto
          </button>
        </div>
      </div>

      {message && <p className="mb-4 rounded-md bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      {error && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {editing !== null && (
        <div className="mb-6 rounded-lg bg-white p-4 shadow-sm">
          <ProductForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? null : editing}
            onSubmit={handleSave}
            onCancel={() => setEditing(null)}
            submitting={saving}
            error={formError}
          />
        </div>
      )}

      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Produto</th>
              <th className="px-4 py-3 font-medium">Preço</th>
              <th className="px-4 py-3 font-medium">Estoque</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 && (
              <tr>
                <td colSpan="5" className="px-4 py-6 text-center text-slate-500">
                  Nenhum produto encontrado.
                </td>
              </tr>
            )}
            {filtered.map((product) => (
              <tr key={product.id} className={product.active ? '' : 'bg-slate-50 text-slate-400'}>
                <td className="px-4 py-3 font-medium">{product.name}</td>
                <td className="px-4 py-3">{money(product.price)}</td>
                <td className="px-4 py-3">
                  {product.stock === 0 ? (
                    <span className="font-medium text-red-600">0 (esgotado)</span>
                  ) : (
                    product.stock
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      product.active ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {product.active ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="space-x-3 px-4 py-3 text-right">
                  <button
                    onClick={() => openForm(product)}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    Editar
                  </button>
                  {product.active ? (
                    <button
                      onClick={() => handleDeactivate(product)}
                      className="font-medium text-red-600 hover:underline"
                    >
                      Inativar
                    </button>
                  ) : (
                    <button
                      onClick={() => handleReactivate(product)}
                      className="font-medium text-green-700 hover:underline"
                    >
                      Reativar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}