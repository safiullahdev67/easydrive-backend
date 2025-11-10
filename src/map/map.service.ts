import { Injectable } from '@nestjs/common';
import { InMemoryService } from '../common/in-memory.service';

@Injectable()
export class MapService {
  constructor(private readonly db: InMemoryService) {}

  nearby(lat: number, lng: number, radiusMeters: number) {
    return this.db.nearbyDrivers(lng, lat, radiusMeters);
  }
}
