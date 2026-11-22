import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const linkClass = 'text-sm font-medium text-slate-600 hover:text-slate-900';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="text-lg font-bold text-indigo-600">
          Sistema de Pedidos
        </Link>

        <div className="flex flex-wrap items-center gap-4">
          {user?.role === 'ADMIN' ? (
            <>
              <Link to="/admin/products" className={linkClass}>Produtos</Link>
              <Link to="/admin/orders" className={linkClass}>Pedidos</Link>
            </>
          ) : (
            <>
              <Link to="/" className={linkClass}>Catálogo</Link>
              {user && (
                <>
                  <Link to="/cart" className={linkClass}>Carrinho</Link>
                  <Link to="/orders" className={linkClass}>Meus pedidos</Link>
                </>
              )}
            </>
          )}

          {user ? (
            <>
              <span className="text-sm text-slate-500">Olá, {user.name}</span>
              <button
                onClick={handleLogout}
                className="rounded-md bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200"
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={linkClass}>Entrar</Link>
              <Link
                to="/register"
                className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Cadastrar
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}