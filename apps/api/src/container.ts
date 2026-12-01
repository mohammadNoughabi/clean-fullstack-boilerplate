import type { AppConfig } from '@config/config.js';
import type { FileStorage } from '@application/interfaces/file-storage.js';
import type { RefreshSessionStore } from '@application/interfaces/session-store.js';
import type { TokenService } from '@application/interfaces/token-service.js';
import type { UserRepository } from '@domain/interfaces/user-repository.js';
import { CreateUserUseCase } from '@application/use-cases/create-user.js';
import { DeleteFileUseCase } from '@application/use-cases/delete-file.js';
import { GetUserUseCase } from '@application/use-cases/get-user.js';
import { ListUsersUseCase } from '@application/use-cases/list-users.js';
import { LoginUserUseCase } from '@application/use-cases/login-user.js';
import { LogoutUserUseCase } from '@application/use-cases/logout-user.js';
import { RefreshSessionUseCase } from '@application/use-cases/refresh-session.js';
import { UploadFilesUseCase } from '@application/use-cases/upload-files.js';
import {
  DeleteImageUseCase,
  GetImageFileUseCase,
  GetImageUseCase,
  ListImagesUseCase,
  UpdateImageUseCase,
  UploadImageUseCase,
} from '@application/use-cases/image-use-cases.js';
import {
  DeleteDescriptionUseCase,
  GetDescriptionUseCase,
  SaveDescriptionUseCase,
} from '@application/use-cases/description-use-cases.js';
import type { ImageRepository } from '@domain/interfaces/image-repository.js';
import type { DescriptionRepository } from '@domain/interfaces/description-repository.js';
import { InMemoryImageRepository } from '@infrastructure/repositories/in-memory-image-repository.js';
import { InMemoryDescriptionRepository } from '@infrastructure/repositories/in-memory-description-repository.js';
import { MongoImageRepository } from '@infrastructure/repositories/mongo-image-repository.js';
import { MongoDescriptionRepository } from '@infrastructure/repositories/mongo-description-repository.js';
import { ImageSizeInspector } from '@infrastructure/images/image-inspector.js';
import { SessionManager } from '@application/services/session-manager.js';
import type { DatabaseManager } from '@infrastructure/database/database-manager.js';
import type { PostgresProvider } from '@infrastructure/database/providers/postgres-provider.js';
import type { RedisProvider } from '@infrastructure/database/providers/redis-provider.js';
import { InMemorySessionStore } from '@infrastructure/repositories/in-memory-session-store.js';
import { InMemoryUserRepository } from '@infrastructure/repositories/in-memory-user-repository.js';
import { MongoUserRepository } from '@infrastructure/repositories/mongo-user-repository.js';
import { PostgresUserRepository } from '@infrastructure/repositories/postgres-user-repository.js';
import { RedisSessionStore } from '@infrastructure/repositories/redis-session-store.js';
import { BcryptPasswordHasher } from '@infrastructure/security/bcrypt-password-hasher.js';
import { JwtTokenService } from '@infrastructure/security/jwt-token-service.js';
import { LocalFileStorage } from '@infrastructure/storage/local-file-storage.js';
import { APP_VERSION, BCRYPT_ROUNDS } from '@shared/constants/index.js';
import { parseDuration } from '@shared/utils/duration.js';

export interface AppContainer {
  readonly version: string;
  readonly startedAt: Date;
  readonly databases: DatabaseManager;
  readonly tokens: TokenService;
  readonly fileStorage: FileStorage;
  readonly useCases: {
    readonly createUser: CreateUserUseCase;
    readonly login: LoginUserUseCase;
    readonly refresh: RefreshSessionUseCase;
    readonly logout: LogoutUserUseCase;
    readonly getUser: GetUserUseCase;
    readonly listUsers: ListUsersUseCase;
    readonly uploadFiles: UploadFilesUseCase;
    readonly deleteFile: DeleteFileUseCase;
    readonly uploadImage: UploadImageUseCase;
    readonly listImages: ListImagesUseCase;
    readonly getImage: GetImageUseCase;
    readonly getImageFile: GetImageFileUseCase;
    readonly updateImage: UpdateImageUseCase;
    readonly deleteImage: DeleteImageUseCase;
    readonly getDescription: GetDescriptionUseCase;
    readonly saveDescription: SaveDescriptionUseCase;
    readonly deleteDescription: DeleteDescriptionUseCase;
  };
}

/**
 * Composition root: the only place that chooses concrete adapters.
 * Swap an adapter here and no use case or controller changes.
 */
export function createContainer(config: AppConfig, databases: DatabaseManager): AppContainer {
  const users = selectUserRepository(config, databases);
  const sessions = selectSessionStore(databases);
  const hasher = new BcryptPasswordHasher(BCRYPT_ROUNDS);
  const tokens = new JwtTokenService({
    accessSecret: config.jwt.accessSecret,
    refreshSecret: config.jwt.refreshSecret,
    accessExpiresIn: config.jwt.accessExpiresIn,
    refreshExpiresIn: config.jwt.refreshExpiresIn,
  });
  const sessionManager = new SessionManager({
    users,
    tokens,
    sessions,
    refreshTtlMs: parseDuration(config.jwt.refreshExpiresIn),
  });
  const fileStorage = new LocalFileStorage(config.upload.dir);
  const content = selectContentRepositories(config, databases);
  const inspector = new ImageSizeInspector();

  return {
    version: APP_VERSION,
    startedAt: new Date(),
    databases,
    tokens,
    fileStorage,
    useCases: {
      createUser: new CreateUserUseCase(users, hasher),
      login: new LoginUserUseCase(users, hasher, sessionManager),
      refresh: new RefreshSessionUseCase(sessionManager),
      logout: new LogoutUserUseCase(sessionManager),
      getUser: new GetUserUseCase(users),
      listUsers: new ListUsersUseCase(users),
      uploadFiles: new UploadFilesUseCase(fileStorage),
      deleteFile: new DeleteFileUseCase(fileStorage),
      uploadImage: new UploadImageUseCase(content.images, fileStorage, inspector),
      listImages: new ListImagesUseCase(content.images),
      getImage: new GetImageUseCase(content.images),
      getImageFile: new GetImageFileUseCase(content.images, fileStorage),
      updateImage: new UpdateImageUseCase(content.images),
      deleteImage: new DeleteImageUseCase(content.images, fileStorage),
      getDescription: new GetDescriptionUseCase(content.descriptions),
      saveDescription: new SaveDescriptionUseCase(content.descriptions),
      deleteDescription: new DeleteDescriptionUseCase(content.descriptions),
    },
  };
}

function selectUserRepository(config: AppConfig, databases: DatabaseManager): UserRepository {
  if (databases.isConnected('postgres')) {
    return new PostgresUserRepository(databases.get<PostgresProvider>('postgres'));
  }
  if (databases.isConnected('mongo')) {
    return new MongoUserRepository();
  }
  if (config.isProduction) {
    throw new Error('Production requires a user database: set POSTGRES_URL or MONGO_URI');
  }
  return new InMemoryUserRepository();
}

/**
 * Images and descriptions are stored in MongoDB. Development without a database uses the in-memory adapters;
 * production requires MongoDB.
 */
function selectContentRepositories(
  config: AppConfig,
  databases: DatabaseManager,
): { images: ImageRepository; descriptions: DescriptionRepository } {
  if (databases.isConnected('mongo')) {
    return { images: new MongoImageRepository(), descriptions: new MongoDescriptionRepository() };
  }
  if (databases.isConnected('postgres')) {
    throw new Error(
      'Images and descriptions are stored in MongoDB: set MONGO_URI (PostgreSQL adapters are not implemented for them)',
    );
  }
  if (config.isProduction) {
    throw new Error('Production requires MongoDB for images and descriptions: set MONGO_URI');
  }
  return {
    images: new InMemoryImageRepository(),
    descriptions: new InMemoryDescriptionRepository(),
  };
}

function selectSessionStore(databases: DatabaseManager): RefreshSessionStore {
  if (databases.isConnected('redis')) {
    return new RedisSessionStore(databases.get<RedisProvider>('redis'));
  }
  return new InMemorySessionStore();
}
