import { plainTextFromDoc, type DescriptionDto, type TiptapDoc } from '@app/contracts';
import { ForbiddenError, NotFoundError } from '@domain/errors/app-error.js';
import type { DescriptionRepository } from '@domain/interfaces/description-repository.js';
import { toDescriptionDto } from '../dtos/description-dto.js';
import type { Requester } from './get-user.js';

export interface DescriptionTarget {
  readonly targetType: string;
  readonly targetId: string;
}

export class GetDescriptionUseCase {
  constructor(private readonly descriptions: DescriptionRepository) {}

  async execute(target: DescriptionTarget): Promise<DescriptionDto> {
    const description = await this.descriptions.findByTarget(target.targetType, target.targetId);
    if (!description) throw new NotFoundError('Description not found');
    return toDescriptionDto(description);
  }
}

/**
 * Creates or replaces a description. The author stays the same after the first save, and only the author or an
 * admin may change it afterwards.
 */
export class SaveDescriptionUseCase {
  constructor(private readonly descriptions: DescriptionRepository) {}

  async execute(
    requester: Requester,
    target: DescriptionTarget,
    doc: TiptapDoc,
  ): Promise<DescriptionDto> {
    const existing = await this.descriptions.findByTarget(target.targetType, target.targetId);
    if (existing && existing.authorId !== requester.userId && requester.role !== 'admin') {
      throw new ForbiddenError('Only the author or an administrator can change this description');
    }

    const saved = await this.descriptions.save({
      targetType: target.targetType,
      targetId: target.targetId,
      authorId: existing?.authorId ?? requester.userId,
      doc,
      plainText: plainTextFromDoc(doc),
    });
    return toDescriptionDto(saved);
  }
}

export class DeleteDescriptionUseCase {
  constructor(private readonly descriptions: DescriptionRepository) {}

  async execute(requester: Requester, target: DescriptionTarget): Promise<void> {
    const existing = await this.descriptions.findByTarget(target.targetType, target.targetId);
    if (!existing) throw new NotFoundError('Description not found');
    if (existing.authorId !== requester.userId && requester.role !== 'admin') {
      throw new ForbiddenError('Only the author or an administrator can delete this description');
    }
    await this.descriptions.delete(target.targetType, target.targetId);
  }
}
