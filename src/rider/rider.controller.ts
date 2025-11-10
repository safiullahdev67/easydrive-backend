import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { RiderService } from './rider.service';

@Controller('rider')
export class RiderController {
  constructor(private readonly service: RiderService) {}

  @Get('basic-registration/:registrationId')
  getStatus(@Param('registrationId') registrationId: string) {
    const data = this.service.getRegistrationStatus(registrationId);
    return { success: true, data };
  }

  @Get('basic-registration/guarantor-requests/:userId')
  getGuarantorRequests(@Param('userId') userId: string) {
    return { success: true, data: [] };
  }

  @Patch('basic-registration/guarantor-approval/:beneficiaryId')
  guarantorApproval(
    @Param('beneficiaryId') beneficiaryId: string,
    @Body() body: any,
  ) {
    return { success: true, data: { beneficiaryId, ...body } };
  }
}
