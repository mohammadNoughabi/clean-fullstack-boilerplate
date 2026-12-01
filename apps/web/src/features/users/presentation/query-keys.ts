export interface UserListFilters {
  readonly page: number;
  readonly limit: number;
}

/** Query key factory. Keys are hierarchical so invalidating `userKeys.all` clears every user query. */
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (filters: UserListFilters) => [...userKeys.lists(), filters] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};
