import request from "./request";

export interface LoginParams {
  usernameOrEmail: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: {
    id: string;
    username: string;
    email: string;
    fullName: string;
    roles: Array<{ name: string }>;
  };
}

export const authApi = {
  login: (data: LoginParams) =>
    request.post<any, LoginResponse>("/auth/login", data),
};
