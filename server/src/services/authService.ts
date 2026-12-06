import type { DatabaseSync } from 'node:sqlite';
import { signToken, verifyPassword } from '../utils/crypto.js';
import { HttpError } from '../utils/httpError.js';

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: string;
  password_hash: string;
}

export interface AuthUserDTO {
  id: number;
  name: string;
  email: string;
  role: string;
}

export class AuthService {
  constructor(
    private readonly db: DatabaseSync,
    private readonly authSecret: string,
  ) {}

  login(email: string, password: string): { token: string; user: AuthUserDTO } {
    const normalizedEmail = email.trim().toLowerCase();
    const row = this.db
      .prepare('SELECT id, name, email, role, password_hash FROM users WHERE email = ?')
      .get(normalizedEmail) as UserRow | undefined;

    if (!row || !verifyPassword(password, row.password_hash)) {
      throw new HttpError(
        401,
        'INVALID_CREDENTIALS',
        'E-mail ou senha incorretos. Verifique os dados de acesso da gestão.',
      );
    }

    const user: AuthUserDTO = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
    };

    const token = signToken(
      { sub: user.id, email: user.email, name: user.name, role: user.role },
      this.authSecret,
    );

    return { token, user };
  }

  getUserById(userId: number): AuthUserDTO {
    const row = this.db
      .prepare('SELECT id, name, email, role FROM users WHERE id = ?')
      .get(userId) as AuthUserDTO | undefined;

    if (!row) {
      throw new HttpError(404, 'USER_NOT_FOUND', 'Conta de gestão não encontrada.');
    }
    return row;
  }
}
