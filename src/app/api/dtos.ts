export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface LoginResponseDto {
  token: string;
  expiresAt: string;
  userId: string;
  email: string;
  fullName: string;
  role: string;
}

// Self sign-up. No role: every sign-up becomes an Employee.
export interface RegisterRequestDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  departmentId: string;
}

// ----- Master data: the lists behind every dropdown (match MasterDataDtos.cs in the API) -----
// The usage counts (userCount / ticketCount) are filled only in the admin view (?all=true).

export interface RoleDto {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
  // Built-in role: cannot be renamed, switched off or deleted.
  isSystem: boolean;
  userCount: number;
}

export interface SaveRoleRequest {
  name: string;
  isActive: boolean;
}

export interface DepartmentDto {
  id: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  userCount: number;
}

export interface SaveDepartmentRequest {
  name: string;
  description?: string | null;
  isActive: boolean;
}

export interface TicketStatusDto {
  id: string;
  name: string;
  code: string;
  color: string;
  sequence: number;
  isClosed: boolean;
  // Built-in status: can be renamed and recoloured, not deleted.
  isSystem: boolean;
  ticketCount: number;
}

export interface SaveTicketStatusRequest {
  name: string;
  color: string;
  sequence: number;
  isClosed: boolean;
}

export interface TicketPriorityDto {
  id: string;
  name: string;
  code: string;
  color: string;
  slaHours: number;
  sortOrder: number;
  ticketCount: number;
}

export interface SaveTicketPriorityRequest {
  name: string;
  color: string;
  slaHours: number;
  sortOrder: number;
}

export interface TicketCategoryDto {
  id: string;
  name: string;
  description?: string | null;
  ticketCount: number;
}

export interface SaveTicketCategoryRequest {
  name: string;
  description?: string | null;
}

// ----- Settings the screens must follow (from appsettings.json through GET /api/settings/client) -----

export interface ClientSettings {
  uploads: {
    maxFileSizeMb: number;
    allowedExtensions: string[];
  };
  passwordPolicy: {
    minLength: number;
    maxLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireDigit: boolean;
    requireSymbol: boolean;
    description: string;
  };
}

// ----- Tickets -----

// A status the signed-in user may move the ticket to next.
export interface StatusOptionDto {
  id: string;
  name: string;
  code: string;
  color: string;
  // True for the last status of the flow (Closed): nothing can change after it.
  isFinal: boolean;
}

// One shape for the ticket list and the ticket details screen (matches TicketResponseDto in the API).
// canAssign and allowedNextStatuses are only filled when a single ticket is loaded.
export interface TicketDto {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  statusId: string;
  statusName: string;
  statusCode: string;
  statusColor: string;
  isClosed: boolean;
  priorityId: string;
  priorityName: string;
  priorityColor: string;
  categoryId: string;
  categoryName: string;
  requesterId: string;
  requesterName: string;
  departmentName: string;
  assignedToUserId?: string | null;
  assigneeName?: string | null;
  commentCount: number;
  attachmentCount: number;
  createdAt: string;
  updatedAt?: string | null;
  dueDate?: string | null;
  resolvedOn?: string | null;
  // Worked out by the server: 'OnTrack' | 'AtRisk' | 'Breached' | 'Met', or '' when there is no due date.
  slaStatus: string;
  // How much of the time between "raised" and "due" has been used, 0 to 100.
  slaPercent: number;
  canAssign: boolean;
  // False once the ticket is closed: no more comments or files.
  canComment: boolean;
  allowedNextStatuses: StatusOptionDto[];
}

export interface CommentDto {
  id: string;
  ticketId: string;
  body: string;
  authorName: string;
  authorRole: string;
  isInternal: boolean;
  createdAt: string;
}

export interface AttachmentDto {
  id: string;
  ticketId: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  uploadedByName: string;
  uploadedAt: string;
}

// One line of a ticket's history: who did what, and when.
export interface TicketHistoryItemDto {
  id: string;
  action: string;
  description: string;
  userName: string;
  createdAt: string;
}

// A Support Engineer a ticket can be assigned to.
export interface AssigneeDto {
  id: string;
  fullName: string;
}

export interface PagedTicketResponseDto {
  items: TicketDto[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateTicketRequestDto {
  title: string;
  description: string;
  priorityId: string;
  categoryId: string;
}

export interface AssignTicketRequestDto {
  assignedToUserId: string;
}

export interface UpdateTicketStatusRequestDto {
  statusId: string;
}

export interface CreateCommentRequestDto {
  body: string;
  isInternal: boolean;
}

// ----- Shared -----

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

// ----- User Management (Phase 11) -----

export interface UserListItem {
  id: string;
  fullName: string;
  email: string;
  role: string;
  department: string;
  isActive: boolean;
  createdOn: string;
}

export interface UserDetail {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  roleId: string;
  roleName: string;
  departmentId: string;
  departmentName: string;
  isActive: boolean;
  createdOn: string;
  lastUpdated?: string | null;
  lastLoginAt?: string | null;
}

export interface UpdateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  departmentId: string;
  isActive: boolean;
}

// An admin creates a user and chooses the role.
export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  roleId: string;
  departmentId: string;
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  email: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UserListQuery {
  pageNumber?: number;
  pageSize?: number;
  search?: string;
  roleId?: string;
  departmentId?: string;
  isActive?: boolean;
  sortBy?: string;
  sortDescending?: boolean;
}

// ----- Audit Logs (Phase 12) -----

export interface AuditLogItem {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entityName: string;
  entityId: string;
  // Something a person can recognise the record by; for tickets, the ticket number.
  entityLabel: string;
  // What happened, in plain words.
  description: string;
  createdOn: string;
}

export interface AuditLogQuery {
  pageNumber?: number;
  pageSize?: number;
  search?: string;
  userId?: string;
  action?: string;
  entityName?: string;
  fromDate?: string;
  toDate?: string;
}

// ----- Dashboard (Phase 10) -----

export interface DashboardStatsResponse {
  totalTickets: number;
  activeTickets: number;
  unassignedTickets: number;
  openTickets: number;
  assignedTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  criticalTickets: number;
  slaBreaches: number;
}

export interface ChartPoint {
  label: string;
  value: number;
  // Colour from the master data (status and priority charts only).
  color?: string | null;
}

export interface DashboardChartsResponse {
  ticketsByStatus: ChartPoint[];
  ticketsByPriority: ChartPoint[];
  ticketsByDepartment: ChartPoint[];
  weeklyTrend: ChartPoint[];
  monthlyTrend: ChartPoint[];
}

export interface ActivityResponse {
  activityType: string;
  ticketId: string;
  ticketNumber: string;
  userName: string;
  description: string;
  timestamp: string;
}

export interface RecentTicketResponse {
  ticketId: string;
  ticketNumber: string;
  title: string;
  status: string;
  statusColor: string;
  priority: string;
  priorityColor: string;
  requester: string;
  assignee?: string | null;
  createdDate: string;
}

// ----- SLA (Phase 14) -----

export interface SlaTicketResponse {
  ticketId: string;
  ticketNumber: string;
  title: string;
  status: string;
  priority: string;
  assignee: string;
  resolutionDueAt: string;
  remainingMinutes: number;
  slaStatus: string;
  isOverdue: boolean;
  escalationLevel: number;
}

export interface SlaPerformanceResponse {
  totalEvaluated: number;
  met: number;
  breached: number;
  atRisk: number;
  onTrack: number;
  overdue: number;
  compliancePercent: number;
  windowDays: number;
}

// ----- Admin screens -----

// Counts for the admin overview. Every value is counted in the database.
export interface AdminOverview {
  totalUsers: number;
  activeUsers: number;
  usersByRole: ChartPoint[];
  roles: number;
  departments: number;
  categories: number;
  priorities: number;
  statuses: number;
  totalTickets: number;
  activeTickets: number;
  unassignedTickets: number;
  overdueTickets: number;
}

// A recurring background job as the server reports it.
export interface BackgroundJob {
  id: string;
  description: string;
  // Cron expression from the server settings.
  schedule: string;
  lastRunAt?: string | null;
  lastRunState: string;
  nextRunAt?: string | null;
  error?: string | null;
}

// How email is set up on the server. Secrets are never sent, only whether they are filled in.
export interface EmailSettingsView {
  enabled: boolean;
  provider: string;
  fromEmail: string;
  fromName: string;
  smtpHost: string;
  smtpPort: number;
  smtpEnableSsl: boolean;
  smtpUsernameSet: boolean;
  smtpPasswordSet: boolean;
  sendGridApiKeySet: boolean;
}
