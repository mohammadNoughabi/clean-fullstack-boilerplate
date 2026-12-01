import type { DescriptionTarget } from '../domain/description';

export const descriptionKeys = {
  all: ['descriptions'] as const,
  detail: (target: DescriptionTarget) =>
    [...descriptionKeys.all, target.targetType, target.targetId] as const,
};
