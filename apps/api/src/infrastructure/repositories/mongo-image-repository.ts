/* eslint-disable @typescript-eslint/no-unsafe-class-instance-assignment -- Mongoose schema definitions are plain config objects by design */
import mongoose from 'mongoose';
import type { ImageMimeType } from '@app/contracts';
import type { Image } from '@domain/entities/image.js';
import type {
  ImageListQuery,
  ImagePatch,
  ImageRepository,
  NewImage,
} from '@domain/interfaces/image-repository.js';

interface ImageDocument {
  _id: mongoose.Types.ObjectId;
  ownerId: string;
  storageKey: string;
  originalName: string;
  mimeType: ImageMimeType;
  sizeBytes: number;
  width: number;
  height: number;
  alt: string;
  caption: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const imageSchema = new mongoose.Schema(
  {
    ownerId: { type: String, required: true, index: true },
    storageKey: { type: String, required: true, unique: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    alt: { type: String, default: '' },
    caption: { type: String, default: null },
  },
  { timestamps: true, versionKey: false },
);

const ImageModel = mongoose.model<ImageDocument>('Image', imageSchema);

function toImage(doc: ImageDocument): Image {
  return {
    id: doc._id.toHexString(),
    ownerId: doc.ownerId,
    storageKey: doc.storageKey,
    originalName: doc.originalName,
    mimeType: doc.mimeType,
    sizeBytes: doc.sizeBytes,
    width: doc.width,
    height: doc.height,
    alt: doc.alt,
    caption: doc.caption ?? null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export class MongoImageRepository implements ImageRepository {
  async create(input: NewImage): Promise<Image> {
    const doc = await ImageModel.create(input);
    return toImage(doc.toObject());
  }

  async findById(id: string): Promise<Image | null> {
    if (!mongoose.isValidObjectId(id)) return null;
    const doc = await ImageModel.findById(id).lean<ImageDocument>().exec();
    return doc ? toImage(doc) : null;
  }

  async list({
    ownerId,
    offset,
    limit,
  }: ImageListQuery): Promise<{ items: Image[]; total: number }> {
    const filter = ownerId === undefined ? {} : { ownerId };
    const [docs, total] = await Promise.all([
      ImageModel.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(offset)
        .limit(limit)
        .lean<ImageDocument[]>()
        .exec(),
      ImageModel.countDocuments(filter).exec(),
    ]);
    return { items: docs.map(toImage), total };
  }

  async update(id: string, patch: ImagePatch): Promise<Image | null> {
    if (!mongoose.isValidObjectId(id)) return null;
    const doc = await ImageModel.findByIdAndUpdate(id, { $set: patch }, { returnDocument: 'after' })
      .lean<ImageDocument>()
      .exec();
    return doc ? toImage(doc) : null;
  }

  async delete(id: string): Promise<boolean> {
    if (!mongoose.isValidObjectId(id)) return false;
    const result = await ImageModel.deleteOne({ _id: id }).exec();
    return result.deletedCount > 0;
  }
}
