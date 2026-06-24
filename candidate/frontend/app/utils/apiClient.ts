import {
  Appointment,
  AppointmentsListParams,
  RescheduleRequest,
  UpdateStatusRequest,
} from "@/app/types";

const API_BASE_URL = "http://localhost:4000";

interface ApiError {
  status: number;
  message: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw {
        status: response.status,
        message: `API request failed: ${response.status}`,
      } as ApiError;
    }

    return response.json();
  }

  async getAppointments(
    params?: AppointmentsListParams,
  ): Promise<Appointment[]> {
    const searchParams = new URLSearchParams();
    if (params?.location) searchParams.append("location", params.location);
    if (params?.status) searchParams.append("status", params.status);
    if (params?.sort) searchParams.append("sort", params.sort);
    if (params?.order) searchParams.append("order", params.order);

    const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
    return this.request<Appointment[]>(`/appointments${query}`);
  }

  async getAppointment(id: string): Promise<Appointment> {
    return this.request<Appointment>(`/appointments/${id}`);
  }

  async updateStatus(
    id: string,
    status: string,
    simulateFailure?: boolean,
  ): Promise<Appointment> {
    const headers: Record<string, string> = {};
    if (simulateFailure) {
      headers["x-simulate-failure"] = "true";
    }

    return this.request<Appointment>(`/appointments/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
      headers,
    });
  }

  async reschedule(
    id: string,
    data: RescheduleRequest,
    simulateFailure?: boolean,
  ): Promise<Appointment> {
    const headers: Record<string, string> = {};
    if (simulateFailure) {
      headers["x-simulate-failure"] = "true";
    }

    return this.request<Appointment>(`/appointments/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
      headers,
    });
  }
}

export const apiClient = new ApiClient();
