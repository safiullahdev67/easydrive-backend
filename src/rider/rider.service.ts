import { Injectable } from '@nestjs/common';

@Injectable()
export class RiderService {
  getRegistrationStatus(registrationId: string) {
    return {
      registrationId,
      status: 'pending',
      updatedAt: new Date().toISOString(),
    };
  }
}
