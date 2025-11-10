import { Injectable } from '@nestjs/common';
import { InMemoryService } from '../common/in-memory.service';

@Injectable()
export class VehicleService {
  constructor(private readonly db: InMemoryService) {}

  register(ownerUserId: string, body: any, files: Record<string, any>) {
    const v = this.db.saveVehicle(ownerUserId, {
      basicInfo: {
        brand: body.basicInfo_brand,
        model: body.basicInfo_model,
        color: body.basicInfo_color,
        acOperational: ['true', '1', 'yes'].includes((body.basicInfo_acOperational || '').toString().toLowerCase()),
        vehicleSpeed: body.basicInfo_vehicleSpeed,
        numberOfPassengerSeats: body.basicInfo_numberOfPassengerSeats,
        transmission: body.basicInfo_transmission,
        description: body.basicInfo_description,
        vehicleType: body.basicInfo_vehicleType,
      },
      registrationPlate: {
        registrationPlateNumber: body.registrationPlate_registrationPlateNumber,
        registrationYear: body.registrationPlate_registrationYear,
      },
      fareInfo: {
        fareAmount: body.fareInfo_fareAmount,
        duration: body.fareInfo_duration,
        currency: body.fareInfo_currency,
      },
      pictures: {
        certificate_frontSideImage: files?.certificate_frontSideImage?.[0]?.originalname,
        certificate_backSideImage: files?.certificate_backSideImage?.[0]?.originalname,
        vehiclePicture_frontSideImage: files?.vehiclePicture_frontSideImage?.[0]?.originalname,
        vehiclePicture_backSideImage: files?.vehiclePicture_backSideImage?.[0]?.originalname,
        vehiclePicture_leftSideImage: files?.vehiclePicture_leftSideImage?.[0]?.originalname,
        vehiclePicture_rightSideImage: files?.vehiclePicture_rightSideImage?.[0]?.originalname,
      },
    });
    return v;
  }

  myVehicles(ownerUserId: string) {
    return this.db.getMyVehicles(ownerUserId);
  }
}
