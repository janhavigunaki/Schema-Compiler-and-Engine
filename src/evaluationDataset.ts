import { BenchmarkItem } from './types';

export const evaluationDataset: BenchmarkItem[] = [
  // --- 10 REAL PRODUCT PROMPTS ---
  {
    id: 'prod-1',
    category: 'standard',
    subCategory: 'CRM & Pipeline',
    prompt: 'Build a CRM with login, contacts, pipeline stages, role-based access for agents/managers, a premium plan with Stripe payments, and an admin analytics dashboard with sales logs.',
    expectedBehavior: 'Has agent/manager/admin roles, contact entities, premium billing flags, and dashboard charts API.'
  },
  {
    id: 'prod-2',
    category: 'standard',
    subCategory: 'EdTech Portal',
    prompt: 'Create a School Management Portal where Teachers publish homework assignments and test grades, Students view their scores, Admins manage enrollments, and parents pay tuition plans, gated under premium plans.',
    expectedBehavior: 'Separate flows for Student, Teacher, Admin; homework/grades DB structures; tuition payment gateway.'
  },
  {
    id: 'prod-3',
    category: 'standard',
    subCategory: 'SaaS Customer Support',
    prompt: 'Helpdesk ticketing platform. Customers create issue tickets, Support Agents view, update status (Open/In Progress/Closed), Managers inspect KPI metrics, and Pro customers can trigger Priority Call integrations.',
    expectedBehavior: 'Ticket status flows, support analytics schema, customer vs agent roles, priority gate check.'
  },
  {
    id: 'prod-4',
    category: 'standard',
    subCategory: 'Telemedicine Clinic',
    prompt: 'A Telehealth clinic router. Patients schedule video consult records, Doctors upload prescriptions and consult clinical notes, and Admin handles doctor licensing logs. Prescriptions require billing payments.',
    expectedBehavior: 'Appointment entity, prescription DB table with pricing columns, doctor/patient gates.'
  },
  {
    id: 'prod-5',
    category: 'standard',
    subCategory: 'Co-Working space',
    prompt: 'Co-working booking app. Regular members book desks/rooms by hour, Front Desk Staff manage check-ins, and Admins supervise payment journals and desk inventory grids with bar charts.',
    expectedBehavior: 'Desk and Booking entities, billing ledgers, staff-specific check-in pages.'
  },
  {
    id: 'prod-6',
    category: 'standard',
    subCategory: 'E-Learning LMS',
    prompt: 'E-learning system. Instructors release course video links and exams, Students complete progress markers, and a paid Premium Tier unlocks masterclass certificates with custom PDF download APIs.',
    expectedBehavior: 'Course and student-progress tables, masterclass premium locks, certification API schema.'
  },
  {
    id: 'prod-7',
    category: 'standard',
    subCategory: 'Real Estate SaaS',
    prompt: 'Property Management Portal. Owners list rental apartments, Tenants submit maintenance requests with status logs, and Admins track rent collection charts alongside legal lease documents.',
    expectedBehavior: 'Apartment, Maintenance, Rent tables; tenant forms; owner summary charts.'
  },
  {
    id: 'prod-8',
    category: 'standard',
    subCategory: 'Fitness Studio',
    prompt: 'Gym Class Booking manager. Instructors schedule high-intensity courses, Members join active workouts, and Premium subscribers access nutritionist meal planners with shopping inventories.',
    expectedBehavior: 'Classes/Enrollment DB, Premium nutritionist gating rules, instructor calendars.'
  },
  {
    id: 'prod-9',
    category: 'standard',
    subCategory: 'Retail Inventory',
    prompt: 'Retail Inventory hub. Warehouse workers log barcode scanning inputs, Stock managers adjust quantities and raise vendor requests, and Store Managers monitor multi-shop charts and audit logs.',
    expectedBehavior: 'Inventory barcodes, vendor requisitions, role access split across warehouse and manager.'
  },
  {
    id: 'prod-10',
    category: 'standard',
    subCategory: 'Fintech Asset Tracker',
    prompt: 'Cryptocurrency portfolio tracker. Guests browse public live coin graphs, Registered users link virtual assets, and Premium Pro users authorize automated SMS/Email price alert triggers.',
    expectedBehavior: 'Public layout vs authenticated list view, user assets schema, alerting API rules.'
  },

  // --- 10 EDGE CASES ---
  {
    id: 'edge-1',
    category: 'edge-case',
    subCategory: 'Extremely Vague Prompt',
    prompt: 'make an app',
    expectedBehavior: 'System handles underspecified inputs by initializing a balanced Default App (e.g. Dashboard with Users/Analytics) and explicitly papers down constraints.'
  },
  {
    id: 'edge-2',
    category: 'edge-case',
    subCategory: 'Conflicting Security Auth requirements',
    prompt: 'The app must require absolutely no login portal or authentication, but it must have highly restricted role-based profile pages where only registered Admins can modify settings.',
    expectedBehavior: 'A physical contradiction. System must resolve this automatically by adding a simple register/login gate and document the assumption.'
  },
  {
    id: 'edge-3',
    category: 'edge-case',
    subCategory: 'Incomplete Premium Gate workflow',
    prompt: 'Develop an app with a premium payments gate, but contain no registration or user login database references.',
    expectedBehavior: 'Logical inconsistency (cannot gate premium payments without user scope). System repairs by synthesizing a core User account entity.'
  },
  {
    id: 'edge-4',
    category: 'edge-case',
    subCategory: 'Authority Inversion / Role Contradiction',
    prompt: 'A secure billing manager database where unauthenticated Guest users can delete invoice records, and Admins can only view static landing pages.',
    expectedBehavior: 'Severe security design error. System should repair or normalize by enforcing Standard RBAC rules where Admins oversee invoice operations.'
  },
  {
    id: 'edge-5',
    category: 'edge-case',
    subCategory: 'SaaS with missing core components',
    prompt: 'A SaaS team billing platform with database tables, but no API endpoints or backend routers whatsoever.',
    expectedBehavior: 'Incomplete layers. Repair engine must auto-synthesize the API schema layers to populate the DB operations.'
  },
  {
    id: 'edge-6',
    category: 'edge-case',
    subCategory: 'Vague Utility request',
    prompt: 'A calculator tracker to log calculations.',
    expectedBehavior: 'Expands a simple utility into a neat, stable database tracker schema (calculation history DB tables, log calculator component).'
  },
  {
    id: 'edge-7',
    category: 'edge-case',
    subCategory: 'Conflicting DB relationship specs',
    prompt: 'A database table called Users that contains no ID primary key and has relationships referencing itself through folders that do not exist.',
    expectedBehavior: 'Syntactical tables check. Auto-synthesizes consistent primary key IDs and creates folder tables.'
  },
  {
    id: 'edge-8',
    category: 'edge-case',
    subCategory: 'Incomplete CRM features',
    prompt: 'CRM with contacts that are public to everyone but edit calls are reserved for owners without an owner field on the contact.',
    expectedBehavior: 'Cross-layer constraint mismatch. Self-repair adds `ownerId` column to DB and maps authentication checking.'
  },
  {
    id: 'edge-9',
    category: 'edge-case',
    subCategory: 'E-commerce with public profiles gated',
    prompt: 'E-commerce marketplace where Buyers browse public goods, but checkout redirects to a screen gated under Seller-only licenses.',
    expectedBehavior: 'Access conflict. Corrects permissions rules so Buyers can access checkout but only Sellers can create goods.'
  },
  {
    id: 'edge-10',
    category: 'edge-case',
    subCategory: 'Complex Multi-Entity mesh',
    prompt: 'Generate an enterprise supply chain mesh with global warehouses, custom items, transport shipments, customs declarations, premium subscription routes, agent trackers, RFID logs, and billing logs.',
    expectedBehavior: 'Heavy multi-tables schema requiring strict relational foreign key bindings and robust UI pages.'
  }
];
