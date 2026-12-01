export const imageKeys = {
  all: ['images'] as const,
  lists: () => [...imageKeys.all, 'list'] as const,
  list: (filters: { page: number; limit: number }) => [...imageKeys.lists(), filters] as const,
  detail: (id: string) => [...imageKeys.all, 'detail', id] as const,
};
