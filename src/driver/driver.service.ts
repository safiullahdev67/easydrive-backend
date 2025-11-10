import { Injectable } from '@nestjs/common';
import { InMemoryService } from '../common/in-memory.service';

@Injectable()
export class DriverService {
  constructor(private readonly db: InMemoryService) {}

  basicRegistration(userFirebaseUid: string, fields: any) {
    const { user } = this.db.getUserByFirebase(userFirebaseUid);
    if (user) {
      user.isDriverRegistered = 'pending';
    }
    return { registrationId: 'mock-reg-' + userFirebaseUid, user };
  }
}
