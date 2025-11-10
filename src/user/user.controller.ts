import { Controller, Get, Param } from '@nestjs/common';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly service: UserService) {}

  @Get('firebase/:firebaseUid')
  getByFirebase(@Param('firebaseUid') firebaseUid: string) {
    const data = this.service.getByFirebase(firebaseUid);
    return { success: true, data };
  }

  @Get('id/:id')
  getById(@Param('id') id: string) {
    const data = this.service.getById(id);
    return { success: true, data };
  }
}
