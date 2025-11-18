# SIGAP TI - Frontend API Integration

## 📁 Struktur API

```
src/api/
├── client.ts                      # Axios instance dengan interceptors
└── services/
    ├── auth.service.ts            # Login, logout, getCurrentUser
    ├── user.service.ts            # User CRUD & management
    ├── ticket.service.ts          # Ticket CRUD & workflow
    ├── workorder.service.ts       # Work Order management
    ├── zoom.service.ts            # Zoom booking management
    ├── asset.service.ts           # BMN & control cards
    └── report.service.ts          # Reports & export
```

## 🔧 Setup

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env`:
```bash
copy .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:8000/api
```

### 3. Run Development Server
```bash
npm run dev
```

## 📡 API Services

### Auth Service
```typescript
import { authService } from '@/api/services/auth.service';

// Login
const { token, user } = await authService.login({ email, password });
localStorage.setItem('auth_token', token);

// Get current user
const user = await authService.getCurrentUser();

// Logout
await authService.logout();
```

### User Service
```typescript
import { userService } from '@/api/services/user.service';

// Get users with filters
const users = await userService.getUsers({
  page: 1,
  per_page: 10,
  search: 'john',
  status: 'active',
  role: 'teknisi'
});

// Get user stats
const stats = await userService.getUserStats();

// Create user
const newUser = await userService.createUser({
  name: 'John Doe',
  email: 'john@example.com',
  password: 'password123',
  password_confirmation: 'password123',
  roles: ['pegawai', 'teknisi']
});

// Update user
await userService.updateUser(userId, { status: 'suspended' });

// Suspend/Activate user
await userService.suspendUser(userId);
await userService.activateUser(userId);
```

### Ticket Service
```typescript
import { ticketService } from '@/api/services/ticket.service';

// Get tickets
const tickets = await ticketService.getTickets({
  page: 1,
  status: 'pending',
  priority: 'high'
});

// Create ticket
const ticket = await ticketService.createTicket({
  bmn_id: 1,
  issue_description: 'Komputer tidak bisa menyala',
  issue_category: 'hardware',
  priority: 'high'
});

// Assign to technician
await ticketService.assignTicket(ticketId, technicianId);

// Add diagnosis
await ticketService.addDiagnosis(ticketId, 'Power supply rusak');

// Complete ticket
await ticketService.completeTicket(ticketId, 'Ganti power supply baru');
```

### Work Order Service
```typescript
import { workOrderService } from '@/api/services/workorder.service';

// Get work orders
const workOrders = await workOrderService.getWorkOrders({
  status: 'in_procurement',
  wo_type: 'sparepart'
});

// Create work order
const wo = await workOrderService.createWorkOrder({
  ticket_id: ticketId,
  wo_type: 'sparepart',
  sparepart_name: 'Power Supply 500W',
  sparepart_price: 500000
});

// Complete work order
await workOrderService.completeWorkOrder(woId);
```

### Zoom Service
```typescript
import { zoomService } from '@/api/services/zoom.service';

// Get bookings
const bookings = await zoomService.getZoomBookings({ status: 'pending' });

// Create booking
const booking = await zoomService.createZoomBooking({
  meeting_title: 'Rapat Koordinasi',
  meeting_date: '2024-01-15',
  start_time: '09:00',
  end_time: '11:00',
  participant_count: 20
});

// Approve booking
await zoomService.approveZoomBooking(bookingId, {
  meeting_id: '123456789',
  meeting_url: 'https://zoom.us/j/123456789',
  passcode: 'abc123'
});

// Reject booking
await zoomService.rejectZoomBooking(bookingId, 'Waktu bentrok');
```

### Asset Service
```typescript
import { assetService } from '@/api/services/asset.service';

// Get assets
const assets = await assetService.getAssets({
  search: 'laptop',
  kondisi: 'baik'
});

// Get asset stats
const stats = await assetService.getAssetStats();

// Search assets (autocomplete)
const results = await assetService.searchAssets('laptop');

// Get repair history
const history = await assetService.getAssetRepairHistory(assetId);

// Get control cards
const cards = await assetService.getControlCards({
  bmn_id: assetId,
  date_from: '2024-01-01',
  date_to: '2024-12-31'
});
```

### Report Service
```typescript
import { reportService } from '@/api/services/report.service';

// Generate report
const report = await reportService.generateReport({
  report_type: 'tickets',
  date_from: '2024-01-01',
  date_to: '2024-12-31',
  status: 'completed'
});

// Export to Excel
const excelBlob = await reportService.exportToExcel({
  report_type: 'workorders',
  date_from: '2024-01-01',
  date_to: '2024-12-31'
});

// Download file
const url = window.URL.createObjectURL(excelBlob);
const a = document.createElement('a');
a.href = url;
a.download = 'report.xlsx';
a.click();
```

## 🛡️ Error Handling

API client memiliki global error handling:

- **401 Unauthorized**: Auto logout & redirect to login
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **422 Validation Error**: Handled by forms
- **500 Server Error**: Server error message

```typescript
try {
  await userService.createUser(data);
} catch (err: any) {
  if (err.response?.status === 422) {
    // Validation errors
    const errors = err.response.data.errors;
    console.log(errors);
  } else {
    // Other errors
    const message = err.response?.data?.message || 'An error occurred';
    console.error(message);
  }
}
```

## 🎨 Components

### LoadingSpinner
```typescript
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

<LoadingSpinner 
  size="md" 
  fullScreen 
  message="Loading data..." 
/>
```

### ErrorMessage
```typescript
import { ErrorMessage } from '@/components/common/ErrorMessage';

<ErrorMessage 
  title="Oops!"
  message="Failed to load data" 
  onRetry={fetchData}
  fullScreen 
/>
```

### EmptyState
```typescript
import { EmptyState } from '@/components/common/EmptyState';
import { Users } from 'lucide-react';

<EmptyState
  icon={Users}
  title="No users found"
  description="Start by adding a new user"
  action={{
    label: 'Add User',
    onClick: () => navigate('/users/create')
  }}
/>
```

## 🔐 Authentication Flow

1. User login via `authService.login()`
2. Store token: `localStorage.setItem('auth_token', token)`
3. API client auto-attach token to all requests
4. On 401 error, auto-logout and redirect to login

## 📝 TypeScript Types

All services have complete TypeScript interfaces:
- Request types (e.g., `CreateUserData`)
- Response types (e.g., `User`, `UserListResponse`)
- List parameters (e.g., `UserListParams`)
- Stats types (e.g., `UserStats`)

## 🚀 Next Steps

1. **Backend Integration**:
   - Pastikan Laravel API running di `http://localhost:8000`
   - Install Laravel Sanctum untuk authentication
   - Buat routes & controllers sesuai service interfaces

2. **Testing**:
   - Test semua API endpoints
   - Validasi error handling
   - Test pagination & filters

3. **Production**:
   - Update `VITE_API_URL` ke production URL
   - Enable HTTPS
   - Configure CORS di backend
