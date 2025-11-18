# Warranty & Service Tracker - IVR INTERIORS

A comprehensive, production-ready service request management system built with **Next.js 14**, **TypeScript**, **TailwindCSS**, and **Supabase**. This application helps manage post-installation service requests, warranties, technician assignments, and builds a searchable service history for each client and project.

## Features

### Core Functionality
- ✅ **Warranty Registration & Tracking** - Register warranties on project completion with duration, covered items, and terms
- ✅ **Service Request Management** - Create, track, and manage service tickets with priority levels and status tracking
- ✅ **Technician Assignment & Scheduling** - Assign technicians to service tickets with scheduling capabilities
- ✅ **Parts & Cost Logging** - Track parts used, costs, and warranty coverage for each service call
- ✅ **SLA Monitoring** - Automatic SLA calculation based on priority with breach tracking
- ✅ **Service History** - Complete service history per project with photos and resolution notes
- ✅ **Multi-role Support** - Admin, Staff, Technician, and Client role-based access control
- ✅ **Email & WhatsApp Notifications** - Templated notifications for ticket lifecycle events
- ✅ **Photo Upload** - Support for uploading photos during ticket creation and resolution
- ✅ **Audit Trail** - Complete ticket activity logs with automatic tracking

### User Roles

#### Admin & Staff
- View and manage all service tickets
- Assign technicians to tickets
- Register warranties for completed projects
- View comprehensive reports and analytics
- Manage users and system settings (Admin only)

#### Technicians
- Mobile-friendly view of assigned tickets
- Update ticket status and progress
- Upload resolution photos
- Log parts used and work notes
- Mark tickets as resolved

#### Clients
- Create new service requests
- View ticket status and history
- Track active warranties
- Receive notifications on ticket updates

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage
- **Icons**: Lucide React
- **Notifications**: Sonner (toast notifications)
- **PDF Generation**: jsPDF + html2canvas
- **Form Handling**: React Hook Form + Zod

## Prerequisites

- Node.js 18+
- npm or yarn
- A Supabase account (free tier works fine)

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd warranty-service-tracker
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Get your project URL and anon key from Settings → API
3. Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

4. Update `.env.local` with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run Database Migrations

In your Supabase project dashboard:

1. Go to **SQL Editor**
2. Run the migration files in order:
   - First: `supabase/migrations/20250101000000_initial_schema.sql`
   - Then: `supabase/migrations/20250101000001_seed_data.sql` (optional, for demo data)

Alternatively, if you have the Supabase CLI installed:

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
```

### 5. Create Initial Users

Since the seed data includes placeholder UUIDs for users, you need to create actual users through Supabase Auth:

1. Go to **Authentication** → **Users** in your Supabase dashboard
2. Click **Add user** and create:
   - **Admin**: admin@ivrinteriors.com (password: password123)
   - **Technician**: tech1@ivrinteriors.com (password: password123)
   - **Client**: client1@example.com (password: password123)

3. After creating users, note their UUIDs and update the seed data if needed, or create new demo data through the app.

### 6. Configure Storage (Optional)

For photo uploads:

1. Go to **Storage** in your Supabase dashboard
2. Create a new bucket named `service-tickets`
3. Set the bucket to **Public** if you want direct image access
4. Configure RLS policies as needed

### 7. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
warranty-service-tracker/
├── app/                          # Next.js App Router
│   ├── dashboard/               # Admin & Staff dashboard
│   │   ├── tickets/            # Ticket management pages
│   │   ├── projects/           # Project pages
│   │   ├── warranties/         # Warranty pages
│   │   └── page.tsx            # Dashboard home
│   ├── technician/             # Technician portal (mobile-friendly)
│   ├── client/                 # Client portal
│   ├── login/                  # Login page
│   ├── signup/                 # Signup page
│   └── page.tsx                # Landing page
├── components/                  # Reusable React components
│   ├── ui/                     # UI components
│   ├── tickets/                # Ticket-related components
│   └── warranties/             # Warranty-related components
├── lib/                        # Utilities and helpers
│   ├── supabase/              # Supabase client config
│   │   ├── client.ts          # Browser client
│   │   └── server.ts          # Server client
│   ├── services/              # Service layer
│   │   └── notifications.ts   # Notification templates & handlers
│   ├── types/                 # TypeScript type definitions
│   │   └── database.types.ts  # Database types
│   └── utils.ts               # Utility functions
├── supabase/                   # Supabase configuration
│   └── migrations/            # SQL migration files
├── middleware.ts               # Next.js middleware for auth
├── .env.example               # Environment variables template
└── README.md                  # This file
```

## Database Schema

### Key Tables

- **profiles** - User profiles extending Supabase auth
- **clients** - Client information (can link to user profiles)
- **projects** - Construction/installation projects
- **warranties** - Warranty records for completed projects
- **service_tickets** - Service request tickets
- **ticket_logs** - Audit trail for ticket changes
- **ticket_parts** - Parts used in service calls
- **sla_configs** - SLA configurations by priority
- **notification_queue** - Queue for email/WhatsApp notifications

See `supabase/migrations/20250101000000_initial_schema.sql` for complete schema.

## Notifications

The application includes templated notifications for:

- Ticket creation
- Technician assignment
- Service visit scheduling
- Ticket resolution

### Email Configuration

Configure your email provider in `.env.local`:

```env
EMAIL_FROM=noreply@ivrinteriors.com
EMAIL_PROVIDER=sendgrid
SENDGRID_API_KEY=your_api_key
```

Supported providers (implement in `lib/services/notifications.ts`):
- SendGrid
- Resend
- AWS SES
- Any SMTP service

### WhatsApp Configuration

Configure WhatsApp notifications (Twilio example):

```env
WHATSAPP_PROVIDER=twilio
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

### Processing Notifications

Notifications are queued in the `notification_queue` table. Process them using:

1. **Cron Job**: Set up a cron job to call the processing function
2. **Serverless Function**: Use Vercel Cron or similar
3. **Supabase Edge Function**: Create an edge function

Example processing endpoint: Create `app/api/cron/notifications/route.ts`

## SLA Configuration

Default SLA hours by priority:

- **Urgent**: 4 hours
- **High**: 24 hours
- **Medium**: 72 hours
- **Low**: 168 hours (1 week)

Configure in the `sla_configs` table or via environment variables.

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy!

```bash
# Or use Vercel CLI
npm install -g vercel
vercel
```

### Deploy to Other Platforms

The app can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- Railway
- DigitalOcean App Platform

## Security Considerations

- ✅ Row Level Security (RLS) enabled on all tables
- ✅ User authentication required for all protected routes
- ✅ Role-based access control
- ✅ Secure environment variables
- ✅ SQL injection prevention via Supabase client
- ✅ XSS protection via React

### Important Security Notes

1. Never commit `.env.local` to version control
2. Rotate API keys regularly
3. Review RLS policies before going to production
4. Set up proper CORS policies
5. Enable rate limiting for API routes
6. Use strong passwords for demo accounts

## Development

### Run Locally

```bash
npm run dev
```

### Build for Production

```bash
npm run build
npm start
```

### Type Checking

```bash
npx tsc --noEmit
```

### Linting

```bash
npm run lint
```

## Customization

### Branding

Update branding in:
- `app/layout.tsx` - Site metadata
- `app/page.tsx` - Landing page
- Components - Logo and company name

### Notification Templates

Edit templates in `lib/services/notifications.ts`

### SLA Rules

Modify SLA rules in database or via admin settings page

## Troubleshooting

### Common Issues

**Issue**: "Failed to fetch" errors
- **Solution**: Check Supabase URL and anon key in `.env.local`

**Issue**: "User not found" or auth errors
- **Solution**: Ensure you've run the migrations and created users in Supabase Auth

**Issue**: Photos not uploading
- **Solution**: Create the `service-tickets` bucket in Supabase Storage and configure permissions

**Issue**: Notifications not sending
- **Solution**: Implement the notification processing cron job and configure email/WhatsApp providers

## Demo Credentials

After setting up the database and creating users, you can use these credentials:

- **Admin**: admin@ivrinteriors.com / password123
- **Technician**: tech1@ivrinteriors.com / password123
- **Client**: client1@example.com / password123

## Future Enhancements

- [ ] Mobile app (React Native)
- [ ] Advanced reporting and analytics
- [ ] Calendar integration for scheduling
- [ ] SMS notifications
- [ ] Multi-language support
- [ ] Automated warranty expiration reminders
- [ ] Client satisfaction surveys
- [ ] Technician performance metrics

## Support

For issues and questions, please create an issue in the GitHub repository.

## License

This project is proprietary software for IVR INTERIORS.

## Credits

Built with ❤️ for IVR INTERIORS using:
- [Next.js](https://nextjs.org)
- [Supabase](https://supabase.com)
- [TailwindCSS](https://tailwindcss.com)
- [Lucide Icons](https://lucide.dev)

---

**Version**: 1.0.0
**Last Updated**: January 2025
