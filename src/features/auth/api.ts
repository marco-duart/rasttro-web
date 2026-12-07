import { http } from '../../api/http';
import type { AuthUser } from '../../api/types';

export const authApi = {
  me: () => http.get<AuthUser>('/auth/me').then((r) => r.data),
};
