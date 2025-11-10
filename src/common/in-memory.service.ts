import { Injectable } from '@nestjs/common';
import { v4 as uuid } from 'uuid';

export interface UserEntity {
  _id: string;
  firebaseUid: string;
  cloudId?: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  role: 'driver' | 'passenger';
  profilePicture?: string;
  isDriverRegistered?: string | boolean | number;
  driverProfileId?: any;
  vehicleId?: string[]; // list of vehicle ids
  importRequestId?: string[];
  gender?: string;
  dateOfBirth?: string;
  isWaiting?: number; // 1 means online
}

export interface VehicleEntity {
  _id: string;
  ownerUserId: string;
  basicInfo: any;
  registrationPlate: any;
  fareInfo: any;
  pictures: any;
}

export interface LiveLocationEntity {
  driverId?: string; // userId or driverProfileId
  vehicleId?: string;
  firebaseUid?: string;
  location: { type: 'Point'; coordinates: [number, number] }; // [lng, lat]
  updatedAt: string;
}

@Injectable()
export class InMemoryService {
  private usersByFirebase = new Map<string, UserEntity>();
  private usersById = new Map<string, UserEntity>();
  private tokens = new Map<string, string>(); // firebaseUid -> access token (mock)
  private fcmByFirebase = new Map<string, string>(); // firebaseUid -> FCM token
  private vehicles = new Map<string, VehicleEntity>();
  private liveLocations: LiveLocationEntity[] = [];

  getOrCreateUserFromFirebase(payload: {
    firebaseUid: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    email?: string;
    role?: 'driver' | 'passenger';
    cloudId?: string;
    profilePicture?: string;
  }): { user: UserEntity; token: string } {
    const {
      firebaseUid,
      firstName = '',
      lastName = '',
      phone = '',
      email = '',
      role = 'passenger',
      cloudId = '',
      profilePicture = 'https://randomuser.me/api/portraits/men/1.jpg',
    } = payload;

    let user = this.usersByFirebase.get(firebaseUid);
    if (!user) {
      user = {
        _id: uuid(),
        firebaseUid,
        firstName,
        lastName,
        email,
        phone,
        role,
        cloudId,
        profilePicture,
        isDriverRegistered: role === 'driver' ? 'pending' : 'not_applicable',
        driverProfileId: undefined,
        vehicleId: [],
        importRequestId: [],
        isWaiting: 0,
      } as UserEntity;
      this.usersByFirebase.set(firebaseUid, user);
      this.usersById.set(user._id, user);
    } else {
      // update fields if provided
      user.firstName = firstName || user.firstName;
      user.lastName = lastName || user.lastName;
      user.email = email || user.email;
      user.phone = phone || user.phone;
      user.role = role || user.role;
      user.cloudId = cloudId || user.cloudId;
      user.profilePicture = profilePicture || user.profilePicture;
    }

    let token = this.tokens.get(firebaseUid);
    if (!token) {
      token = `mock-token-${firebaseUid}`;
      this.tokens.set(firebaseUid, token);
    }
    return { user, token };
  }

  getUserByToken(token: string): { user?: UserEntity; firebaseUid?: string } {
    if (!token) return {};
    for (const [firebaseUid, tok] of this.tokens.entries()) {
      if (tok === token) {
        return { user: this.usersByFirebase.get(firebaseUid), firebaseUid };
      }
    }
    // Also support mock-token-<uid> format directly
    if (token.startsWith('mock-token-')) {
      const firebaseUid = token.substring('mock-token-'.length);
      return { user: this.usersByFirebase.get(firebaseUid), firebaseUid };
    }
    return {};
  }

  getUserByFirebase(firebaseUid: string): { user: UserEntity | undefined; token: string } {
    const user = this.usersByFirebase.get(firebaseUid);
    let token = this.tokens.get(firebaseUid);
    if (!token) {
      token = `mock-token-${firebaseUid}`;
      this.tokens.set(firebaseUid, token);
    }
    return { user, token };
  }

  registerFcmToken(firebaseUid: string, fcmToken: string) {
    this.fcmByFirebase.set(firebaseUid, fcmToken);
  }

  getFcmToken(firebaseUid: string): string | undefined {
    return this.fcmByFirebase.get(firebaseUid);
  }

  getUserById(userId: string): UserEntity | undefined {
    return this.usersById.get(userId);
  }

  setUserOnline(firebaseUid: string, online: boolean) {
    const u = this.usersByFirebase.get(firebaseUid);
    if (u) {
      u.isWaiting = online ? 1 : 0;
    }
  }

  listRideTypes() {
    return [
      { id: 'standard', title: 'Standard', baseFare: 100, perKm: 50 },
      { id: 'premium', title: 'Premium', baseFare: 150, perKm: 70 },
      { id: 'luxury', title: 'Luxury', baseFare: 250, perKm: 120 },
      { id: 'pickup', title: 'Pickup/Loader', baseFare: 400, perKm: 200 },
    ];
  }

  saveVehicle(ownerUserId: string, payload: {
    basicInfo: any;
    registrationPlate: any;
    fareInfo: any;
    pictures: any;
  }): VehicleEntity {
    const v: VehicleEntity = {
      _id: uuid(),
      ownerUserId,
      basicInfo: payload.basicInfo,
      registrationPlate: payload.registrationPlate,
      fareInfo: payload.fareInfo,
      pictures: payload.pictures,
    };
    this.vehicles.set(v._id, v);
    const u = this.getUserById(ownerUserId);
    if (u) {
      u.vehicleId = u.vehicleId || [];
      u.vehicleId.push(v._id);
    }
    return v;
  }

  getMyVehicles(ownerUserId: string): VehicleEntity[] {
    const list: VehicleEntity[] = [];
    for (const v of this.vehicles.values()) {
      if (v.ownerUserId === ownerUserId) list.push(v);
    }
    return list;
  }

  addLiveLocation(loc: LiveLocationEntity) {
    this.liveLocations.push(loc);
  }

  nearbyDrivers(lng: number, lat: number, radiusMeters: number) {
    // mock by returning a few around the given point
    const out: LiveLocationEntity[] = [];
    for (let i = 0; i < 5; i++) {
      const dLng = (Math.random() - 0.5) * 0.02; // ~2km
      const dLat = (Math.random() - 0.5) * 0.02;
      out.push({
        driverId: uuid(),
        vehicleId: uuid(),
        location: { type: 'Point', coordinates: [lng + dLng, lat + dLat] },
        updatedAt: new Date().toISOString(),
      });
    }
    return out;
  }

  getLatestLocation(query: { driverId?: string; vehicleId?: string; driverProfileId?: string; firebaseUid?: string }) {
    // simplified: return empty or one mocked entry
    return [
      {
        driverId: query.driverId || uuid(),
        vehicleId: query.vehicleId || uuid(),
        location: { type: 'Point', coordinates: [67.0309, 24.8607] },
        updatedAt: new Date().toISOString(),
      },
    ];
  }
}
