export function notFound(req, res) {
  res.status(404).json({ message: 'Rota não encontrada' });
}

export function errorHandler(err, req, res, next) {
  if (err.status) {
    return res.status(err.status).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({ message: 'Erro interno do servidor' });
}