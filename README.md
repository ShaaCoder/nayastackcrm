# CRM Pro - Comprehensive Account Management System

A full-featured Customer Relationship Management (CRM) application built with React, TypeScript, and Supabase. This application provides all the essential tools needed to manage customer relationships, track sales opportunities, and handle billing operations.

## 🚀 Features

### Core CRM Functionality
- **Account Management** - Complete customer/organization profiles with contact details, industry info, and revenue tracking
- **Contact Management** - Individual contact records linked to accounts with roles and communication preferences
- **Lead Tracking** - Capture and qualify potential customers through the sales funnel
- **Sales Pipeline** - Visual opportunity management with customizable stages and probability tracking
- **Activity Logging** - Track calls, meetings, emails, tasks, and notes with due dates and priorities
- **Invoice & Quote Generation** - Create professional invoices and quotes with line items, tax calculations, and PDF export

### Analytics & Reporting
- **Interactive Dashboard** - Real-time metrics, charts, and key performance indicators
- **Pipeline Visualization** - Kanban-style pipeline view with drag-and-drop functionality
- **Revenue Tracking** - Monitor sales performance and forecast revenue
- **Activity Analytics** - Track team productivity and customer engagement

### Advanced Features
- **Search & Filtering** - Comprehensive search across all modules with advanced filtering options
- **Data Export** - Export data to CSV and generate PDF reports
- **Lead Integrations** - Import leads from JustDial, Google My Business, Facebook, and LinkedIn
- **Responsive Design** - Optimized for desktop, tablet, and mobile devices
- **Real-time Updates** - Live data synchronization across all users

## 🛠 Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL database with real-time subscriptions)
- **Charts**: Chart.js with React integration
- **PDF Generation**: jsPDF for invoice and report exports
- **Date Handling**: date-fns for robust date manipulation
- **API Integration**: Axios for external platform integrations
- **Icons**: Lucide React for consistent iconography

## 📊 Database Schema

The application uses a comprehensive PostgreSQL schema with the following core tables:

- `accounts` - Company/organization records
- `contacts` - Individual contacts within accounts
- `leads` - Potential customers in various qualification stages
- `opportunities` - Active sales deals in the pipeline
- `activities` - Communication logs and task management
- `invoices` - Billing documents and quotations
- `invoice_items` - Line items for invoices and quotes

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm
- Supabase account and project

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd crm-pro
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new Supabase project at https://supabase.com
   - Run the provided SQL migrations in your Supabase SQL editor
   - Copy your project URL and anon key

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:5173` to access the application

## 📁 Project Structure

```
src/
├── components/           # React components
│   ├── Layout.tsx       # Main application layout
│   ├── Dashboard.tsx    # Analytics dashboard
│   ├── Accounts.tsx     # Account management
│   ├── Contacts.tsx     # Contact management
│   ├── Leads.tsx        # Lead tracking
│   ├── Opportunities.tsx # Sales pipeline
│   ├── Activities.tsx   # Activity logging
│   └── Invoices.tsx     # Billing management
├── lib/
│   └── supabase.ts      # Database client and types
├── App.tsx              # Main application component
└── main.tsx             # Application entry point

supabase/
└── migrations/          # Database schema files
    ├── create_crm_schema.sql
    └── insert_sample_data.sql
```

## 🎯 Key Features Explained

### Lead Integration System
- **Multi-Platform Support** - Connect with JustDial, Google My Business, Facebook Lead Ads, and LinkedIn Sales Navigator
- **Automated Lead Scoring** - Intelligent scoring based on source, completeness, and engagement metrics
- **Real-time Sync** - Configurable sync frequency from hourly to manual
- **Lead Deduplication** - Automatic detection and handling of duplicate leads across platforms
- **Custom Filtering** - Import only leads that meet your criteria and score thresholds

### Google Maps Lead Generation
- **Location-Based Search** - Find businesses by city, state, and business type
- **Smart Duplicate Prevention** - API calls are avoided if leads already exist in database
- **Comprehensive Business Data** - Import ratings, reviews, contact info, and business hours
- **Intelligent Lead Scoring** - Automatic scoring based on ratings, reviews, and business activity
- **Geographic Filtering** - Search within specific radius and filter by business categories
- **Batch Import** - Import individual leads or all results at once

### Dashboard Analytics
- Real-time metrics showing total accounts, contacts, leads, and pipeline value
- Interactive charts displaying pipeline performance by stage
- Lead distribution by status with color-coded doughnut chart
- Recent activity timeline and overdue task alerts

### Sales Pipeline Management
- Visual Kanban board with drag-and-drop opportunity management
- Stage-based pipeline tracking (Prospecting → Qualification → Proposal → Negotiation → Closed)
- Probability-based revenue forecasting
- Expected close date tracking and overdue deal alerts

### Activity Management
- Comprehensive activity logging for calls, meetings, emails, notes, and tasks
- Priority-based task management with due date tracking
- Automatic overdue detection and highlighting
- Activity linking to accounts, contacts, opportunities, and leads

### Invoice & Quote Generation
- Professional invoice and quote creation with customizable line items
- Automatic tax calculation and total computation
- PDF generation and download functionality
- Multiple status tracking (Draft, Sent, Paid, Overdue, Cancelled)

### External Platform Integration
- **JustDial Integration** - Import business leads with ratings, categories, and contact details
- **Google My Business** - Sync customer reviews and inquiries from your business listings
- **Facebook Lead Ads** - Automatically import leads from your Facebook advertising campaigns
- **LinkedIn Sales Navigator** - Connect with professional prospects and decision makers
- **Google Maps API Integration** - Generate leads by searching businesses in specific cities and states with intelligent duplicate detection

## 🔒 Security Features

- Row Level Security (RLS) enabled on all database tables
- Secure API endpoints with proper authorization
- SQL injection protection through parameterized queries
- XSS protection through React's built-in sanitization

## 📱 Responsive Design

The application is fully responsive and optimized for:
- **Desktop** (1024px+) - Full feature set with side navigation
- **Tablet** (768px - 1024px) - Adapted layouts with touch-friendly interfaces
- **Mobile** (< 768px) - Collapsible navigation and stacked layouts

## 🚀 Deployment

### Environment Variables
For lead integrations, add these to your `.env` file:
```
# JustDial API
VITE_JUSTDIAL_API_KEY=your_justdial_api_key

# Google My Business API
VITE_GOOGLE_API_KEY=your_google_api_key

# Facebook Graph API
VITE_FACEBOOK_ACCESS_TOKEN=your_facebook_access_token

# LinkedIn API
VITE_LINKEDIN_API_KEY=your_linkedin_api_key

# Google Maps API for lead generation
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

### Production Build
```bash
npm run build
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel --prod
```

### Deploy to Netlify
```bash
npm run build
# Upload the 'dist' folder to Netlify
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙋‍♂️ Support

For support and questions:
- Open an issue on GitHub
- Check the documentation in the `/docs` folder
- Review the sample data for usage examples

## 🎉 Acknowledgments

- Supabase for providing an excellent backend-as-a-service platform
- Tailwind CSS for the utility-first CSS framework
- Chart.js for beautiful and responsive charts
- Lucide React for the comprehensive icon library

---

**CRM Pro** - Empowering businesses with comprehensive customer relationship management tools.