import * as userModel from '../models/userModel.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { signToken } from '../utils/jwt.js';
import AppError from '../utils/AppError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function register(data) {
  const { name, email, password, zipCode, addressNumber, addressComplement } = data;

  if (!name || !email || !password || !zipCode || !addressNumber) {
    throw new AppError('Nome, e-mail, senha, CEP e número são obrigatórios');
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new AppError('E-mail inválido');
  }
  if (password.length < 8) {
    throw new AppError('A senha deve ter no mínimo 8 caracteres');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await userModel.findByEmail(normalizedEmail);
  if (existing) {
    throw new AppError('E-mail já cadastrado', 409);
  }

  const passwordHash = await hashPassword(password);
  const id = await userModel.createCustomer({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    zipCode,
    addressNumber,
    addressComplement,
  });

  return userModel.findById(id);
}

export async function login({ email, password }) {
  if (!email || !password) {
    throw new AppError('E-mail e senha são obrigatórios');
  }

  const user = await userModel.findByEmail(email.trim().toLowerCase());
  const valid = user && (await comparePassword(password, user.password_hash));
  if (!valid) {
    throw new AppError('E-mail ou senha inválidos', 401);
  }

  return {
    token: signToken(user),
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
}

export async function getProfile(id) {
  const user = await userModel.findById(id);
  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }
  return user;
}