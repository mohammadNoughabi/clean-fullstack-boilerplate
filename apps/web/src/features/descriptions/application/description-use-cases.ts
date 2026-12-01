import type { DescriptionDto, TiptapDoc } from '@app/contracts';
import type { DescriptionTarget } from '../domain/description';

/** Port for description data. */
export interface DescriptionRepository {
  get(target: DescriptionTarget, signal?: AbortSignal): Promise<DescriptionDto | null>;
  save(target: DescriptionTarget, doc: TiptapDoc): Promise<DescriptionDto>;
  remove(target: DescriptionTarget): Promise<void>;
}

export function getDescription(
  repository: DescriptionRepository,
  target: DescriptionTarget,
  signal?: AbortSignal,
): Promise<DescriptionDto | null> {
  return repository.get(target, signal);
}

export function saveDescription(
  repository: DescriptionRepository,
  target: DescriptionTarget,
  doc: TiptapDoc,
): Promise<DescriptionDto> {
  return repository.save(target, doc);
}

export function deleteDescription(
  repository: DescriptionRepository,
  target: DescriptionTarget,
): Promise<void> {
  return repository.remove(target);
}
