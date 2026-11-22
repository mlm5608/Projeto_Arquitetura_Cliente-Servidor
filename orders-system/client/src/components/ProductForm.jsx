import { useState } from 'react';
import FormField from './FormField';

export default function ProductForm({ initial, onSubmit, onCancel, submitting, error }) {
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    price: initial ? String(initial.price) : '',
    stock: initial ? String(initial.stock) : '0',
    imageUrl: initial?.image_url ?? '',
  });

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({
      name: form.name,
      description: form.description || null,
      price: Number(form.price),
      stock: Number(form.stock),
      imageUrl: form.imageUrl || null,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold">{initial ? 'Editar produto' : 'Novo produto'}</h2>

      {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <FormField label="Nome" id="name" name="name" value={form.name} onChange={handleChange} required />

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-slate-700">
          Descrição
        </label>
        <textarea
          id="description"
          name="description"
          rows="3"
          value={form.description}
          onChange={handleChange}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Preço (R$)"
          id="price"
          name="price"
          type="number"
          step="0.01"
          min="0.01"
          value={form.price}
          onChange={handleChange}
          required
        />
        <FormField
          label={initial ? 'Estoque (valor total, substitui o atual)' : 'Estoque inicial'}
          id="stock"
          name="stock"
          type="number"
          step="1"
          min="0"
          value={form.stock}
          onChange={handleChange}
          required
        />
      </div>

      <FormField
        label="URL da imagem (opcional)"
        id="imageUrl"
        name="imageUrl"
        value={form.imageUrl}
        onChange={handleChange}
      />

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? 'Salvando...' : 'Salvar'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}