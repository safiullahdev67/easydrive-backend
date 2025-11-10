import { Controller, Get, Query } from '@nestjs/common';
import { MapService } from './map.service';

@Controller()
export class MapController {
  constructor(private readonly service: MapService) {}

  @Get('vehicle-live-locations/nearby')
  nearby1(
    @Query('lat') latQ: string,
    @Query('lng') lngQ: string,
    @Query('radius') radiusQ: string,
  ) {
    const lat = parseFloat(latQ);
    const lng = parseFloat(lngQ);
    const radius = parseInt(radiusQ || '5000', 10);
    const data = this.service.nearby(lat, lng, radius);
    return { success: true, data };
  }

  // Alternative paths to satisfy client fallbacks
  @Get('vehiclelivelocations/nearby')
  nearby2(@Query('lat') lat: string, @Query('lng') lng: string, @Query('radius') r: string) {
    return this.nearby1(lat, lng, r);
  }

  @Get('vehicle-live-locations')
  nearby3(@Query('lat') lat: string, @Query('lng') lng: string, @Query('radius') r: string) {
    return this.nearby1(lat, lng, r);
  }

  @Get('vehiclelivelocations')
  nearby4(@Query('lat') lat: string, @Query('lng') lng: string, @Query('radius') r: string) {
    return this.nearby1(lat, lng, r);
  }

  @Get('map/nearby-drivers')
  nearby5(@Query('lat') lat: string, @Query('lng') lng: string, @Query('radius') r: string) {
    return this.nearby1(lat, lng, r);
  }

  @Get('drivers/nearby')
  nearby6(@Query('lat') lat: string, @Query('lng') lng: string, @Query('radius') r: string) {
    return this.nearby1(lat, lng, r);
  }
}
