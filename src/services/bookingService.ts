import type { ApiResponse } from '../types/api';
import type {
  ActiveSession,
  ConfirmPartialHoldRequest,
  ReleasedSeat,
  ReleaseSeatsRequest,
  ReserveFullyData,
  ReservePartialData,
  ReserveSeatsRequest,
  ReserveZoneRequest,
  ReserveZoneResponse,
  StartCheckoutRequest,
  StartCheckoutResponse,
} from '../types/booking';
import { requestData, requestEnvelope } from './httpClient';

export const bookingService = {
  getMyActiveSession(signal?: AbortSignal): Promise<ActiveSession | null> {
    return requestData<ActiveSession | null>('/api/seats/my-active-session', {
      method: 'GET',
      auth: true,
      signal,
    });
  },

  reserveSeats(
    payload: ReserveSeatsRequest
  ): Promise<ApiResponse<ReserveFullyData | ReservePartialData>> {
    return requestEnvelope<ReserveFullyData | ReservePartialData>('/api/seats/reserve', {
      method: 'POST',
      body: payload,
      auth: true,
      allowSuccessFalse: true,
    });
  },

  confirmPartialHold(payload: ConfirmPartialHoldRequest): Promise<ReserveFullyData> {
    return requestData<ReserveFullyData>('/api/seats/confirm-partial-hold', {
      method: 'POST',
      body: payload,
      auth: true,
    });
  },

  reserveZone(payload: ReserveZoneRequest): Promise<ReserveZoneResponse> {
    return requestData<ReserveZoneResponse>('/api/seats/reserve-zone', {
      method: 'POST',
      body: payload,
      auth: true,
    });
  },

  startCheckout(payload: StartCheckoutRequest): Promise<StartCheckoutResponse> {
    return requestData<StartCheckoutResponse>('/api/seats/start-checkout', {
      method: 'POST',
      body: payload,
      auth: true,
    });
  },

  releaseSeats(payload: ReleaseSeatsRequest): Promise<ReleasedSeat[]> {
    return requestData<ReleasedSeat[]>('/api/seats/release', {
      method: 'POST',
      body: payload,
      auth: true,
    });
  },
};
