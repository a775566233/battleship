import {
  ExportCodeRecord,
  FleetSide,
  GameMode,
  MapId,
  PVPLimits,
  PVPRoomState,
  PVPRoomSummary,
  SaveKind,
  SavedConfigPayload,
  ServerSaveSlot,
  ServerUser,
  ShipClassId,
  ShipDeploymentPose,
} from '../types';

const KEY_SERVER_URL = 'battleship_server_url_v1';
const KEY_AUTH_TOKEN = 'battleship_auth_token_v1';

export interface RoomWSHandlers {
  onRoomState?: (state: PVPRoomState) => void;
  onBattleStart?: (msg: {
    mapId: MapId;
    customMapName?: string;
    customMapJson?: string;
    presetName?: string;
    presetJson?: string;
    battleSeed: number;
    teamARoster: ShipClassId[];
    teamBRoster: ShipClassId[];
    teamADeployments: ShipDeploymentPose[];
    teamBDeployments: ShipDeploymentPose[];
    teamADeployJson?: string;
    teamBDeployJson?: string;
  }) => void;
  onRTSCommand?: (msg: { fleet: FleetSide; sender: string; command: any }) => void;
  onStateSnapshot?: (snapshot: any) => void;
  onChat?: (msg: { fleet: FleetSide; sender: string; text: string }) => void;
  onError?: (message: string) => void;
  onClosed?: (reason: string) => void;
}

export interface RoomWSConnection {
  sendRoster: (roster: ShipClassId[]) => void;
  sendReady: (ready: boolean) => void;
  sendDeployment: (deployments: ShipDeploymentPose[], deployReady: boolean, deployJson?: string) => void;
  sendRTSCommand: (command: any) => void;
  sendStateSnapshot: (snapshot: any) => void;
  sendChat: (text: string) => void;
  close: () => void;
}

export class ServerClient {
  private serverUrl: string;
  private token: string;
  private user: ServerUser | null = null;
  private cachedLimits: PVPLimits | null = null;

  constructor() {
    this.serverUrl = (localStorage.getItem(KEY_SERVER_URL) || 'http://localhost:8080').replace(/\/+$/, '');
    this.token = localStorage.getItem(KEY_AUTH_TOKEN) || '';
  }

  public getServerUrl(): string {
    return this.serverUrl;
  }

  public setServerUrl(url: string): void {
    this.serverUrl = (url.trim() || 'http://localhost:8080').replace(/\/+$/, '');
    localStorage.setItem(KEY_SERVER_URL, this.serverUrl);
  }

  public getUser(): ServerUser | null {
    return this.user;
  }

  public isLoggedIn(): boolean {
    return this.user !== null && this.token.length > 0;
  }

  public getCachedLimits(): PVPLimits | null {
    return this.cachedLimits;
  }

  public logout(): void {
    this.token = '';
    this.user = null;
    localStorage.removeItem(KEY_AUTH_TOKEN);
  }

  private async request<T>(path: string, opts: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((opts.headers as Record<string, string>) || {}),
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    let res: Response;
    try {
      res = await fetch(`${this.serverUrl}${path}`, { ...opts, headers });
    } catch {
      throw new Error('无法连接服务器，请检查网络或服务器地址');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `服务器错误 (${res.status})`);
    }
    return data as T;
  }

  public async checkHealth(): Promise<{ ok: boolean }> {
    return this.request('/api/health');
  }

  public async tryRestoreSession(): Promise<ServerUser | null> {
    if (!this.token) return null;
    try {
      const data = await this.request<{ user: ServerUser; pvpLimits: PVPLimits }>('/api/auth/me');
      this.user = data.user;
      this.cachedLimits = data.pvpLimits;
      return this.user;
    } catch {
      this.logout();
      return null;
    }
  }

  public async sendRegisterCode(email: string): Promise<{
    ok: boolean;
    message: string;
    expiresInSec: number;
    cooldownSec: number;
    devMode?: boolean;
    devCode?: string;
  }> {
    return this.request('/api/auth/register/send-code', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  public async register(username: string, email: string, code: string, password: string): Promise<ServerUser> {
    const data = await this.request<{ token: string; user: ServerUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, code, password }),
    });
    this.token = data.token;
    this.user = data.user;
    localStorage.setItem(KEY_AUTH_TOKEN, this.token);
    return data.user;
  }

  public async login(username: string, password: string): Promise<ServerUser> {
    const data = await this.request<{ token: string; user: ServerUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    this.token = data.token;
    this.user = data.user;
    localStorage.setItem(KEY_AUTH_TOKEN, this.token);
    return data.user;
  }

  public async sendPasswordResetCode(email: string): Promise<{
    ok: boolean;
    message: string;
    expiresInSec: number;
    cooldownSec: number;
    devMode?: boolean;
    devCode?: string;
  }> {
    return this.request('/api/auth/password/send-code', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  public async resetPassword(email: string, code: string, newPassword: string): Promise<{ ok: boolean; message: string }> {
    return this.request('/api/auth/password/reset', {
      method: 'POST',
      body: JSON.stringify({ email, code, newPassword }),
    });
  }

  // ===== Server Cloud Save Slots (Logged-in Users Only) =====
  public async listServerSaves(): Promise<{ slots: ServerSaveSlot[]; used: number; maxSlots: number }> {
    const data = await this.request<{ slots: ServerSaveSlot[]; used: number; maxSlots: number }>('/api/saves');
    if (this.user) {
      this.user.usedSlots = data.used;
      this.user.effectiveMaxSlots = data.maxSlots;
    }
    return data;
  }

  public async createServerSave(
    name: string,
    mode: SaveKind,
    description: string,
    payload: SavedConfigPayload
  ): Promise<ServerSaveSlot> {
    const data = await this.request<{ slot: ServerSaveSlot }>('/api/saves', {
      method: 'POST',
      body: JSON.stringify({
        name,
        mode,
        description,
        payloadJson: JSON.stringify(payload),
      }),
    });
    return data.slot;
  }

  public async updateServerSave(
    slotId: number,
    name: string,
    mode: SaveKind,
    description: string,
    payload: SavedConfigPayload
  ): Promise<ServerSaveSlot> {
    const data = await this.request<{ slot: ServerSaveSlot }>(`/api/saves/${slotId}`, {
      method: 'PUT',
      body: JSON.stringify({
        name,
        mode,
        description,
        payloadJson: JSON.stringify(payload),
      }),
    });
    return data.slot;
  }

  public async deleteServerSave(slotId: number): Promise<void> {
    await this.request(`/api/saves/${slotId}`, { method: 'DELETE' });
  }

  // ===== Export Codes (POST requires login; GET works for Guests & Users!) =====
  public async createExportCode(
    title: string,
    mode: SaveKind,
    description: string,
    payload: SavedConfigPayload
  ): Promise<ExportCodeRecord> {
    const data = await this.request<{ export: ExportCodeRecord }>('/api/exports', {
      method: 'POST',
      body: JSON.stringify({
        title,
        mode,
        description,
        payloadJson: JSON.stringify(payload),
      }),
    });
    return data.export;
  }

  public async fetchExportByCode(code: string): Promise<ExportCodeRecord> {
    const clean = encodeURIComponent(code.trim().toUpperCase());
    const data = await this.request<{ export: ExportCodeRecord }>(`/api/exports/${clean}`);
    return data.export;
  }

  // ===== PVP Rooms & Real-Time WebSocket =====
  public async getPVPLimits(): Promise<PVPLimits> {
    const data = await this.request<{ limits: PVPLimits }>('/api/pvp/limits');
    this.cachedLimits = data.limits;
    return data.limits;
  }

  public async listRooms(): Promise<{ rooms: PVPRoomSummary[]; serverLimits: PVPLimits }> {
    const data = await this.request<{ rooms: PVPRoomSummary[]; serverLimits: PVPLimits }>('/api/rooms');
    this.cachedLimits = data.serverLimits;
    return data;
  }

  public async findRoomByCode(code: string): Promise<PVPRoomSummary> {
    const clean = encodeURIComponent(code.trim().toUpperCase());
    const data = await this.request<{ room: PVPRoomSummary }>(`/api/rooms/by-code/${clean}`);
    return data.room;
  }

  public async createRoom(req: {
    name: string;
    mapId: MapId;
    customMapName?: string;
    customMapJson?: string;
    presetName?: string;
    presetJson?: string;
    password?: string;
    hidden: boolean;
    hostLimits?: Partial<PVPLimits>;
  }): Promise<{ room: PVPRoomSummary; fleet: FleetSide }> {
    return this.request('/api/rooms', {
      method: 'POST',
      body: JSON.stringify(req),
    });
  }

  public async joinRoom(roomId: string, password = ''): Promise<{ room: PVPRoomSummary; fleet: FleetSide }> {
    return this.request(`/api/rooms/${encodeURIComponent(roomId)}/join`, {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  }

  public async leaveRoom(roomId: string): Promise<void> {
    await this.request(`/api/rooms/${encodeURIComponent(roomId)}/leave`, { method: 'POST' });
  }

  public connectRoomWS(roomId: string, handlers: RoomWSHandlers): RoomWSConnection {
    const wsBase = this.serverUrl.replace(/^http/i, 'ws');
    const url = `${wsBase}/ws/rooms/${encodeURIComponent(roomId)}?token=${encodeURIComponent(this.token)}`;
    const ws = new WebSocket(url);

    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(String(ev.data));
        if (msg.type === 'room_state') handlers.onRoomState?.(msg as PVPRoomState);
        else if (msg.type === 'battle_start') handlers.onBattleStart?.(msg);
        else if (msg.type === 'rts_command') handlers.onRTSCommand?.(msg);
        else if (msg.type === 'state_snapshot') handlers.onStateSnapshot?.(msg.snapshot);
        else if (msg.type === 'chat') handlers.onChat?.(msg);
        else if (msg.type === 'error') handlers.onError?.(msg.message || '房间操作失败');
        else if (msg.type === 'room_closed') handlers.onClosed?.(msg.reason || '房间已关闭');
      } catch {
        // ignore malformed frames
      }
    };

    ws.onclose = () => {
      handlers.onClosed?.('连接已断开');
    };

    const send = (obj: unknown) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(obj));
      }
    };

    return {
      sendRoster: (roster) => send({ type: 'update_roster', roster }),
      sendReady: (ready) => send({ type: 'set_ready', ready }),
      sendDeployment: (deployments, deployReady, deployJson) =>
        send({ type: 'update_deployment', deployments, deployReady, deployJson }),
      sendRTSCommand: (command) => send({ type: 'rts_command', command }),
      sendStateSnapshot: (snapshot) => send({ type: 'state_snapshot', snapshot }),
      sendChat: (text) => send({ type: 'chat', text }),
      close: () => {
        try {
          ws.close();
        } catch {
          // ignore
        }
      },
    };
  }
}
