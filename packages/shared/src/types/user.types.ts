export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  isAdmin: boolean;
  status: UserStatus;
  registrationType: "company" | "bank" | "investment";
  organizationName?: string; // Getter que viene de organization.name
  organization?: {
    id: string;
    name: string;
    type: "company" | "bank" | "investment";
    status: "active" | "inactive" | "suspended" | "pending_verification";
  };
  emailVerified: boolean;
  onboardingCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type UserStatus = "active" | "inactive" | "suspended";

export interface UserCreateDTO {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  organizationName?: string;
  registrationType: "company" | "bank" | "investment";
}

export interface UserUpdateDTO {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  organizationName?: string;
}

export interface UserLoginDTO {
  email: string;
  password: string;
}

export interface UserLoginResponseDTO {
  accessToken: string;
  refreshToken: string;
  user: User;
}
