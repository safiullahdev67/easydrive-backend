import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @Post('firebase')
  firebase(@Body() body: any) {
    const data = this.service.firebaseAuth(body);
    return { success: true, data };
  }
}
