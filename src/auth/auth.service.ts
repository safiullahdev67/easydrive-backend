import { Injectable } from '@nestjs/common';
import { InMemoryService, UserEntity } from '../common/in-memory.service';

@Injectable()
export class AuthService {
  constructor(private readonly db: InMemoryService) {}

  firebaseAuth(body: any) {
    const {
      firebaseUid,
      firstName,
      lastName,
      phone,
      email,
      role,
      cloudId,
      profilePicture,
    } = body || {};

    const { user, token } = this.db.getOrCreateUserFromFirebase({
      firebaseUid,
      firstName,
      lastName,
      phone,
      email,
      role,
      cloudId,
      profilePicture,
    });

    return { user, access_token: token } as { user: UserEntity; access_token: string };
  }
}
