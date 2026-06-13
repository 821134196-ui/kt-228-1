export type UserRole = 'visitor' | 'coach' | 'admin' | 'super_admin';

export interface JwtPayload {
  userId: string;
  role: UserRole;
  memberId?: string;
  coachId?: string;
}

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data?: T;
  errors?: string[];
  timestamp: string;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginationResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type TicketType = 'day' | 'night' | 'season';
export type TicketStatus = 'pending_payment' | 'paid' | 'used' | 'expired' | 'refunded';

export type SlopeDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type SlopeStatus = 'open' | 'closed' | 'maintenance' | 'warning';

export type CoachLevel = 'L1' | 'L2' | 'L3' | 'L4';
export type CourseType = 'beginner' | 'intermediate' | 'advanced' | 'private';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type RentalCategory = 'ski' | 'snowboard' | 'boots' | 'helmet' | 'goggles' | 'gloves' | 'clothing';
export type RentalStatus = 'available' | 'rented' | 'maintenance' | 'damaged';
export type RentalOrderStatus = 'pending' | 'picked_up' | 'returned' | 'overdue';

export type MemberLevel = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
