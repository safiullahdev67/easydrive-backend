import { Body, Controller, Get, Param, Patch, Post, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { VehicleService } from './vehicle.service';
import { FileFieldsInterceptor } from '@nestjs/platform-express';

@Controller('vehicle')
export class VehicleController {
  constructor(private readonly service: VehicleService) {}

  @Post('register')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'certificate_frontSideImage', maxCount: 1 },
      { name: 'certificate_backSideImage', maxCount: 1 },
      { name: 'vehiclePicture_frontSideImage', maxCount: 1 },
      { name: 'vehiclePicture_backSideImage', maxCount: 1 },
      { name: 'vehiclePicture_leftSideImage', maxCount: 1 },
      { name: 'vehiclePicture_rightSideImage', maxCount: 1 },
    ]),
  )
  register(@UploadedFiles() files: any, @Body() body: any) {
    const ownerUserId = body.ownerUserId || body.userId || body.user || 'mock-owner';
    const vehicle = this.service.register(ownerUserId, body, files);
    return { success: true, data: { vehicle } };
  }

  @Get('my-vehicles')
  myVehicles() {
    // In production, use auth token to get userId
    const userId = 'mock-owner';
    const data = this.service.myVehicles(userId);
    return { success: true, data };
  }

  @Post('import/request')
  createImportRequest(@Body() body: any) {
    return { success: true, data: { ...body, _id: 'mock-import-request' } };
  }

  @Get('import-requests/pending')
  listPending() {
    return { success: true, data: [] };
  }

  @Patch('import/request/:requestId/process')
  process(@Param('requestId') requestId: string, @Body() body: any) {
    return { success: true, data: { requestId, ...body } };
  }
}
