/* eslint-disable @typescript-eslint/no-unsafe-class-instance-assignment -- Mongoose schema definitions are plain config objects by design */
import mongoose from 'mongoose';
import type { TiptapDoc } from '@app/contracts';
import type { Description } from '@domain/entities/description.js';
import type {
  DescriptionRecord,
  DescriptionRepository,
} from '@domain/interfaces/description-repository.js';

interface DescriptionDocument {
  _id: mongoose.Types.ObjectId;
  targetType: string;
  targetId: string;
  authorId: string;
  doc: TiptapDoc;
  plainText: string;
  createdAt: Date;
  updatedAt: Date;
}

const descriptionSchema = new mongoose.Schema(
  {
    targetType: { type: String, required: true },
    targetId: { type: String, required: true },
    authorId: { type: String, required: true },
    // Validated by the API contract before it reaches this layer, so the document is stored as-is.
    doc: { type: mongoose.Schema.Types.Mixed, required: true },
    plainText: { type: String, default: '' },
  },
  { timestamps: true, versionKey: false },
);
descriptionSchema.index({ targetType: 1, targetId: 1 }, { unique: true });

const DescriptionModel = mongoose.model<DescriptionDocument>('Description', descriptionSchema);

function toDescription(doc: DescriptionDocument): Description {
  return {
    id: doc._id.toHexString(),
    targetType: doc.targetType,
    targetId: doc.targetId,
    authorId: doc.authorId,
    doc: doc.doc,
    plainText: doc.plainText,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export class MongoDescriptionRepository implements DescriptionRepository {
  async findByTarget(targetType: string, targetId: string): Promise<Description | null> {
    const doc = await DescriptionModel.findOne({ targetType, targetId })
      .lean<DescriptionDocument>()
      .exec();
    return doc ? toDescription(doc) : null;
  }

  async save(record: DescriptionRecord): Promise<Description> {
    const doc = await DescriptionModel.findOneAndUpdate(
      { targetType: record.targetType, targetId: record.targetId },
      { $set: { authorId: record.authorId, doc: record.doc, plainText: record.plainText } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    )
      .lean<DescriptionDocument>()
      .exec();
    return toDescription(doc);
  }

  async delete(targetType: string, targetId: string): Promise<boolean> {
    const result = await DescriptionModel.deleteOne({ targetType, targetId }).exec();
    return result.deletedCount > 0;
  }
}
