import { Logger } from '@nestjs/common';
import {
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { InMemoryService } from '../common/in-memory.service';
import { v4 as uuid } from 'uuid';

@WebSocketGateway({ cors: { origin: '*' } })
export class AppGateway {
  private readonly logger = new Logger(AppGateway.name);
  private socketToFirebase = new Map<string, string>();
  private firebaseToSockets = new Map<string, Set<string>>();

  constructor(private readonly db: InMemoryService) {}

  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    const fuid = this.socketToFirebase.get(client.id);
    if (fuid) {
      this.db.setUserOnline(fuid, false);
      this.socketToFirebase.delete(client.id);
      const set = this.firebaseToSockets.get(fuid);
      if (set) {
        set.delete(client.id);
        if (set.size === 0) this.firebaseToSockets.delete(fuid);
      }
    }
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('firebaseIdRecord')
  handleFirebaseIdRecord(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    const firebaseUid: string = data?.firebaseUid || 'unknown';
    this.socketToFirebase.set(client.id, firebaseUid);
    let set = this.firebaseToSockets.get(firebaseUid);
    if (!set) {
      set = new Set<string>();
      this.firebaseToSockets.set(firebaseUid, set);
    }
    set.add(client.id);
    this.db.setUserOnline(firebaseUid, true);
    const { user, token } = this.db.getOrCreateUserFromFirebase({ firebaseUid });
    const payload = { user, access_token: token };
    client.emit('firebaseIdData', { success: true, data: payload });
  }

  @SubscribeMessage('rideTypesData')
  handleRideTypes(@ConnectedSocket() client: Socket) {
    const rides = this.db.listRideTypes();
    client.emit('rideTypesDataResponse', { success: true, data: rides });
  }

  @SubscribeMessage('rideRequest')
  handleRideRequest(@MessageBody() data: any) {
    const ride = {
      _id: 'mock-ride-' + uuid(),
      ...data,
      createdAt: new Date().toISOString(),
    };
    this.server.emit('rideRequestResponse', { success: true, rideRequestData: ride });
    this.server.emit('rideRequests', ride);
  }

  @SubscribeMessage('rideSearch')
  handleRideSearch(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    const items = Array.from({ length: 5 }).map((_, i) => ({
      id: uuid(),
      name: `Driver ${i + 1}`,
      vehicleType: data?.vehicleType || 'standard',
      distanceMeters: Math.floor(Math.random() * 3000) + 200,
      price: Math.floor(Math.random() * 500) + 100,
    }));
    client.emit('rideSearchResponse', { success: true, data: items });
  }

  @SubscribeMessage('rideRequestChannel')
  handleRideRequestChannel(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    const rideRequestId: string = data?.rideRequestId || data?.rideId || '';
    if (rideRequestId) {
      const room = `ride:${rideRequestId}`;
      client.join(room);
      const ack = { success: true, message: `Subscribed to rideRequests channel`, rideRequestId };
      client.emit('rideRequestChannelResponse', ack);
      return ack;
    }
    const fail = { success: false, message: 'rideRequestId missing' };
    client.emit('rideRequestChannelResponse', fail);
    return fail;
  }

  @SubscribeMessage('rideCall')
  handleRideCall(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    const rideRequestId: string = data?.rideRequestId || data?.rideId || '';
    const initiatedBy: string = data?.initiatedBy || 'driver';
    let targetFirebase: string | undefined = data?.passengerFirebaseUid || data?.firebaseUid;
    // If only a passenger userId is provided, resolve it to firebaseUid
    if (!targetFirebase) {
      const candidateId: string | undefined = data?.passengerUserId || data?.passengerId;
      if (candidateId) {
        const user = this.db.getUserById(candidateId);
        if (user?.firebaseUid) targetFirebase = user.firebaseUid;
      }
    }
    const room = rideRequestId ? `ride:${rideRequestId}` : '';
    const payload = {
      rideRequestId,
      initiatedBy,
      at: new Date().toISOString(),
    };
    if (targetFirebase && this.firebaseToSockets.has(targetFirebase)) {
      const set = this.firebaseToSockets.get(targetFirebase)!;
      for (const sid of set) {
        this.server.to(sid).emit('rideCall', payload);
      }
    }
    // Also emit to the ride room (so both parties joined on this ride receive it)
    if (room) {
      this.server.to(room).emit('rideCall', payload);
    }
    // Always broadcast globally as a safety net (clients filter by ride id)
    this.server.emit('rideCall', payload);
    return { success: true };
  }

  @SubscribeMessage('rideCallEnd')
  handleRideCallEnd(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    const rideRequestId: string = data?.rideRequestId || data?.rideId || '';
    const room = rideRequestId ? `ride:${rideRequestId}` : '';
    const payload = {
      rideRequestId,
      at: new Date().toISOString(),
    };
    // Emit to ride room
    if (room) {
      this.server.to(room).emit('rideCallEnd', payload);
    }
    // Global safety broadcast
    this.server.emit('rideCallEnd', payload);
    return { success: true };
  }

  @SubscribeMessage('driverLocationUpdate')
  handleDriverLocationUpdate(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    const rideRequestId: string = data?.rideRequestId || data?.rideId || '';
    const room = rideRequestId ? `ride:${rideRequestId}` : '';
    const payload = {
      ...data,
      at: new Date().toISOString(),
    };
    if (room) {
      this.server.to(room).emit('driverLocationUpdate', payload);
    }
    // Always broadcast globally as a safety net
    this.server.emit('driverLocationUpdate', payload);
    return { success: true };
  }

  @SubscribeMessage('requestDriverLocation')
  handleRequestDriverLocation(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    const rideRequestId: string = data?.rideRequestId || data?.rideId || '';
    const room = rideRequestId ? `ride:${rideRequestId}` : '';
    const payload = {
      ...data,
      at: new Date().toISOString(),
    };
    if (room) {
      // forward to everyone subscribed to this ride (driver should respond with driverLocationUpdate)
      client.to(room).emit('requestDriverLocation', payload);
    } else {
      client.broadcast.emit('requestDriverLocation', payload);
    }
    return { success: true };
  }

  @SubscribeMessage('rideAcceptOrReject')
  handleRideAcceptOrReject(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    const rideRequestId: string = data?.rideRequestId || data?.rideId || data?._id || '';
    const room = rideRequestId ? `ride:${rideRequestId}` : '';
    const payload = {
      ...data,
      rideRequestId,
      at: new Date().toISOString(),
    };
    // broadcast plain event for existing client listeners
    if (room) {
      this.server.to(room).emit('rideAcceptOrReject', payload);
    }
    // Always broadcast globally as a safety net in case clients haven't joined the room yet
    this.server.emit('rideAcceptOrReject', payload);
    // also emit a response envelope for clients expecting *_Response
    const response = { success: true, data: payload };
    if (room) {
      this.server.to(room).emit('rideAcceptOrRejectResponse', response);
    }
    // Always broadcast the response globally as well
    this.server.emit('rideAcceptOrRejectResponse', response);
    return response;
  }

  @SubscribeMessage('driverLocationGet')
  handleDriverLocationGet(@ConnectedSocket() client: Socket, @MessageBody() body: any) {
    const list = this.db.getLatestLocation({
      driverId: body?.driverId,
      vehicleId: body?.vehicleId,
      driverProfileId: body?.driverProfileId,
      firebaseUid: body?.firebaseUid,
    });
    const resp = { success: true, data: list };
    // emit a response event for clients that listen to it
    client.emit('driverLocationGetResponse', resp);
    // return for ack
    return resp;
  }
}
