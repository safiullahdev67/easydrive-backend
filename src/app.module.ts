import { Module } from '@nestjs/common';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { InMemoryService } from './common/in-memory.service';
import { UserController } from './user/user.controller';
import { UserService } from './user/user.service';
import { VehicleController } from './vehicle/vehicle.controller';
import { VehicleService } from './vehicle/vehicle.service';
import { RiderController } from './rider/rider.controller';
import { RiderService } from './rider/rider.service';
import { DriverController } from './driver/driver.controller';
import { DriverService } from './driver/driver.service';
import { MapController } from './map/map.controller';
import { MapService } from './map/map.service';
import { AppGateway } from './gateway/app.gateway';
import { AgoraController } from './agora/agora.controller';
import { AgoraService } from './agora/agora.service';
import { MessagingController } from './messaging/messaging.controller';
import { MessagingService } from './messaging/messaging.service';

@Module({
  imports: [],
  controllers: [
    AuthController,
    UserController,
    VehicleController,
    RiderController,
    DriverController,
    MapController,
    AgoraController,
    MessagingController,
  ],
  providers: [
    InMemoryService,
    AuthService,
    UserService,
    VehicleService,
    RiderService,
    DriverService,
    MapService,
    AppGateway,
    AgoraService,
    MessagingService,
  ],
})
export class AppModule {}
