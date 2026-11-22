import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import FormField from '../components/FormField';

function formatZipCode(value) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    zipCode: '',
    addressNumber: '',
    addressComplement: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'zipCode' ? formatZipCode(value) : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('A senha deve ter no mínimo 8 caracteres');
      return;
    }
    if (form.zipCode.length !== 9) {
      setError('Informe um CEP válido (00000-000)');
      return;
    }

    setLoading(true);
    try {
      await api('/auth/register', { method: 'POST', body: form });
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-lg bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-bold">Cadastro</h1>

      {error && (
        <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Nome" id="name" name="name" value={form.name} onChange={handleChange} required />
        <FormField label="E-mail" id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
        <FormField
          label="Senha (mínimo 8 caracteres)"
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="CEP"
            id="zipCode"
            name="zipCode"
            placeholder="00000-000"
            value={form.zipCode}
            onChange={handleChange}
            required
          />
          <FormField
            label="Número"
            id="addressNumber"
            name="addressNumber"
            value={form.addressNumber}
            onChange={handleChange}
            required
          />
        </div>

        <FormField
          label="Complemento (opcional)"
          id="addressComplement"
          name="addressComplement"
          value={form.addressComplement}
          onChange={handleChange}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? 'Cadastrando...' : 'Cadastrar'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-500">
        Já tem conta?{' '}
        <Link to="/login" className="font-medium text-indigo-600 hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}