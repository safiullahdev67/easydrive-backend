import { Body, Controller, Post, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { AnyFilesInterceptor, FileFieldsInterceptor } from '@nestjs/platform-express';
import { DriverService } from './driver.service';

@Controller('driver')
export class DriverController {
  constructor(private readonly service: DriverService) {}

  @Post('basic-registration')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'basicInfo_profilePicture', maxCount: 1 },
      { name: 'cnicInfo_frontSideImage', maxCount: 1 },
      { name: 'cnicInfo_backSideImage', maxCount: 1 },
      { name: 'selfieInfo_selfieWithIdImage', maxCount: 1 },
      { name: 'licenseInfo_frontSideImage', maxCount: 1 },
      { name: 'licenseInfo_backSideImage', maxCount: 1 },
    ]),
  )
  registerDriver(@UploadedFiles() files: any, @Body() body: any) {
    const firebaseUid = body.firebaseUid || body.basicInfo_firebaseUid || body.userFirebaseUid || 'unknown';
    const data = this.service.basicRegistration(firebaseUid, { files, body });
    return { success: true, data };
  }
}
