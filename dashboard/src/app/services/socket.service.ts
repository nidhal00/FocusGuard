import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket: Socket;
  private timerSubject = new BehaviorSubject<any>(null);
  timer$ = this.timerSubject.asObservable();

  constructor() {
    this.socket = io('http://localhost:3000');

    this.socket.on('connect', () => console.log('Socket connected to backend'));
    this.socket.on('timerUpdated', (data) => {
      this.timerSubject.next(data);
    });
  }

  syncTimer(data: any) {
    this.socket.emit('syncTimer', data);
  }
}
