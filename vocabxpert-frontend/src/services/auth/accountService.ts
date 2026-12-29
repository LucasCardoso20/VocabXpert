import apiClient from '../../api/client';

export type RegisteredUser = {
  userId: string;
  defaultListId: string | null;
};

type AccountResponse = { ok: true; user: RegisteredUser | null };

export async function getRegisteredUser(): Promise<RegisteredUser | null> {
  const { data } = await apiClient.get<AccountResponse>('/auth/me');

  return data.user;
}

export async function claimLegacyUser(
  legacyUserId: string
): Promise<RegisteredUser | null> {
  const { data } = await apiClient.post<AccountResponse>('/auth/claim', {
    legacyUserId,
  });

  return data.user;
}
