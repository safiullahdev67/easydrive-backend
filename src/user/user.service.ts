import { Injectable } from '@nestjs/common';
import { InMemoryService } from '../common/in-memory.service';

@Injectable()
export class UserService {
  constructor(private readonly db: InMemoryService) {}

  getByFirebase(firebaseUid: string) {
    const { user, token } = this.db.getUserByFirebase(firebaseUid);
    // if user is undefined, create a minimal one
    if (!user) {
      const res = this.db.getOrCreateUserFromFirebase({ firebaseUid });
      return { user: res.user, access_token: res.token };
    }
    return { user, access_token: token };
  }

  getById(id: string) {
    const user = this.db.getUserById(id);
    if (!user) return { user: undefined, access_token: '' };
    const { token } = this.db.getUserByFirebase(user.firebaseUid);
    return { user, access_token: token };
  }
}
