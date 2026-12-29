import { http } from '../../api/http';
import type { DeleteAccountDto } from '../../api/generated/models/DeleteAccountDto';

export interface DeletedAccount {
  /** O e-mail e a senha também foram apagados (não eram usados em outro app nem por uma empresa). */
  accountDeleted: boolean;
}

export const accountApi = {
  delete: (body: DeleteAccountDto) => http.delete<DeletedAccount>('/me', { data: body }).then((r) => r.data),
};
