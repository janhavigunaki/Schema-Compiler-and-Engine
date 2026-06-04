import { CompiledSchema } from '../types';

export const mockSchemas: Record<string, CompiledSchema> = {
  crm: {
    ui: {
      pages: [
        {
          id: 'crm-dashboard',
          title: 'CRM Sales Dashboard',
          url: '/dashboard',
          requiredRole: 'Agent',
          layout: 'dashboard',
          components: [
            {
              id: 'kpi-stats',
              type: 'stats',
              label: 'Key Sales Performance Indicators',
              apiEndpoint: '/api/analytics/sales'
            },
            {
              id: 'pipeline-funnel',
              type: 'chart',
              label: 'Leads Pipeline stages',
              apiEndpoint: '/api/analytics/pipeline'
            },
            {
              id: 'deals-table',
              type: 'table',
              label: 'Active High-Priority Deals',
              apiEndpoint: '/api/deals'
            }
          ]
        },
        {
          id: 'crm-contacts',
          title: 'Prospect Contacts Logs',
          url: '/contacts',
          requiredRole: 'Agent',
          layout: 'list-view',
          components: [
            {
              id: 'contact-form-add',
              type: 'form',
              label: 'Enroll New Prospect Opportunity',
              apiEndpoint: '/api/contacts',
              fields: [
                { key: 'name', label: 'Full Name', type: 'string', placeholder: 'e.g. Jean Dupont' },
                { key: 'email', label: 'Email Address', type: 'string', placeholder: 'jean@compagnie.com' },
                { key: 'phone', label: 'Phone Number', type: 'string', placeholder: '+33 6 1234 5678' },
                { key: 'company', label: 'Company Affiliation', type: 'string', placeholder: 'Indus Corp' },
                { key: 'dealValue', label: 'Estimated Deal Size ($)', type: 'number', placeholder: '5000' }
              ],
              actions: [
                { id: 'btn-add-contact', label: 'Insert to Pipeline', type: 'submit' }
              ]
            },
            {
              id: 'contacts-list-table',
              type: 'table',
              label: 'All Active Clients & Leads',
              apiEndpoint: '/api/contacts'
            }
          ]
        },
        {
          id: 'crm-billing-premium',
          title: 'Enterprise Premium Plan & Billing',
          url: '/billing',
          isGatedByPremium: true,
          layout: 'single-card',
          components: [
            {
              id: 'upgrade-premium-form',
              type: 'form',
              label: 'Configure Stripe Recurring Payment Details',
              apiEndpoint: '/api/billing/subscribe',
              fields: [
                { key: 'cardNumber', label: 'Cardholder Number', type: 'string', placeholder: '4242 4242 4242 4242' },
                { key: 'expiry', label: 'Expiration', type: 'string', placeholder: '12/28' },
                { key: 'cvv', label: 'CVV', type: 'string', placeholder: '123' }
              ],
              actions: [
                { id: 'btn-sub', label: 'Activate Premium License ($49/mo)', type: 'submit' }
              ]
            }
          ]
        }
      ]
    },
    api: {
      endpoints: [
        {
          id: 'get-contacts',
          path: '/api/contacts',
          method: 'GET',
          description: 'Fetch list of CRM contacts and leads in active pipeline',
          requiredRole: 'Agent',
          gatedByPremium: false,
          parameters: [],
          responseFields: [
            { name: 'id', type: 'number' },
            { name: 'name', type: 'string' },
            { name: 'email', type: 'string' },
            { name: 'phone', type: 'string' },
            { name: 'company', type: 'string' },
            { name: 'dealValue', type: 'number' }
          ],
          successMockData: [
            { id: 1, name: 'Alice Smith', email: 'alice@nextech.com', phone: '555-0192', company: 'NexTech Solutions', dealValue: 12000 },
            { id: 2, name: 'Bob Johnson', email: 'bob@alphaops.co', phone: '555-3841', company: 'Alpha Operations', dealValue: 4500 },
            { id: 3, name: 'Charlie Davis', email: 'charlie@globex.org', phone: '555-9852', company: 'Globex Holdings', dealValue: 24000 }
          ]
        },
        {
          id: 'post-contact',
          path: '/api/contacts',
          method: 'POST',
          description: 'Add a new client contact prospect into the collection',
          requiredRole: 'Agent',
          gatedByPremium: false,
          parameters: [
            { name: 'name', in: 'body', type: 'string', required: true },
            { name: 'email', in: 'body', type: 'string', required: true },
            { name: 'company', in: 'body', type: 'string', required: false },
            { name: 'dealValue', in: 'body', type: 'number', required: false }
          ],
          responseFields: [
            { name: 'id', type: 'number' },
            { name: 'status', type: 'string' }
          ],
          successMockData: { id: 4, status: 'Successfully created contact profile' }
        },
        {
          id: 'get-sales-stats',
          path: '/api/analytics/sales',
          method: 'GET',
          description: 'Retrieve general sales analytics, revenue figures and aggregate reports',
          requiredRole: 'Agent',
          gatedByPremium: false,
          parameters: [],
          responseFields: [
            { name: 'activeOpportunities', type: 'number' },
            { name: 'totalRevenueSigned', type: 'number' },
            { name: 'forecastPipeln', type: 'number' }
          ],
          successMockData: { activeOpportunities: 18, totalRevenueSigned: 145000, forecastPipeln: 40500 }
        },
        {
          id: 'get-pipeline-charts',
          path: '/api/analytics/pipeline',
          method: 'GET',
          description: 'Retrieve statistical funnel distribution of opportunities',
          requiredRole: 'Agent',
          gatedByPremium: false,
          parameters: [],
          responseFields: [
            { name: 'leadsCount', type: 'number' },
            { name: 'qualificationCount', type: 'number' },
            { name: 'proposalCount', type: 'number' },
            { name: 'negotiationCount', type: 'number' },
            { name: 'closedWonCount', type: 'number' }
          ],
          successMockData: [
            { name: 'Prospecting', value: 40 },
            { name: 'Proposal Sent', value: 25 },
            { name: 'Negotiation', value: 15 },
            { name: 'Closed Won', value: 20 }
          ]
        },
        {
          id: 'get-deals',
          path: '/api/deals',
          method: 'GET',
          description: 'List premium deals logged in database',
          requiredRole: 'Agent',
          gatedByPremium: false,
          parameters: [],
          responseFields: [
            { name: 'dealName', type: 'string' },
            { name: 'amount', type: 'number' }
          ],
          successMockData: [
            { id: 1, dealName: 'Enterprise SaaS License Sync', amount: 84000 },
            { id: 2, dealName: 'Cloud Infrastructure Partnership', amount: 62000 }
          ]
        },
        {
          id: 'stripe-billing-subscribe',
          path: '/api/billing/subscribe',
          method: 'POST',
          description: 'Upgrade the active team to premium plan via simulated Stripe billing',
          gatedByPremium: false,
          parameters: [
            { name: 'cardNumber', in: 'body', type: 'string', required: true }
          ],
          responseFields: [
            { name: 'success', type: 'boolean' },
            { name: 'message', type: 'string' }
          ],
          successMockData: { success: true, message: 'Premium subscription successfully billed.' }
        }
      ]
    },
    db: {
      tables: [
        {
          id: 't-contacts',
          name: 'contacts',
          columns: [
            { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false },
            { name: 'name', type: 'VARCHAR', isPrimaryKey: false, isNullable: false },
            { name: 'email', type: 'VARCHAR', isPrimaryKey: false, isNullable: false },
            { name: 'phone', type: 'VARCHAR', isPrimaryKey: false, isNullable: true },
            { name: 'company', type: 'VARCHAR', isPrimaryKey: false, isNullable: true },
            { name: 'dealValue', type: 'DECIMAL', isPrimaryKey: false, isNullable: true }
          ],
          relationships: []
        },
        {
          id: 't-deals',
          name: 'deals',
          columns: [
            { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false },
            { name: 'contactId', type: 'INTEGER', isPrimaryKey: false, isNullable: false },
            { name: 'dealName', type: 'VARCHAR', isPrimaryKey: false, isNullable: false },
            { name: 'amount', type: 'DECIMAL', isPrimaryKey: false, isNullable: false }
          ],
          relationships: [
            { type: 'many-to-one', column: 'contactId', relatedTable: 'contacts', relatedColumn: 'id' }
          ]
        }
      ]
    },
    auth: {
      roles: ['Agent', 'Manager', 'Admin'],
      rules: [
        { role: 'Agent', permissions: ['read:contacts', 'create:contacts', 'read:leads'], allowedPages: ['/dashboard', '/contacts'] },
        { role: 'Manager', permissions: ['read:contacts', 'create:contacts', 'read:leads', 'approve:deals'], allowedPages: ['/dashboard', '/contacts'] },
        { role: 'Admin', permissions: ['admin:all'], allowedPages: ['/dashboard', '/contacts', '/billing'] }
      ],
      premiumGating: {
        enabled: true,
        featuresGated: ['/billing']
      }
    }
  },

  school: {
    ui: {
      pages: [
        {
          id: 'academic-dashboard',
          title: 'Academics Portal Panel',
          url: '/dashboard',
          requiredRole: 'Teacher',
          layout: 'dashboard',
          components: [
            {
              id: 'school-stats',
              type: 'stats',
              label: 'Average Academic metrics',
              apiEndpoint: '/api/school/stats'
            },
            {
              id: 'students-grades-list',
              type: 'table',
              label: 'Student test assignment registers',
              apiEndpoint: '/api/assignments'
            }
          ]
        },
        {
          id: 'post-homework',
          title: 'Publish Assignment homework',
          url: '/actions',
          requiredRole: 'Teacher',
          layout: 'form-split',
          components: [
            {
              id: 'homework-form',
              type: 'form',
              label: 'Form to broadcast assignments',
              apiEndpoint: '/api/assignments',
              fields: [
                { key: 'title', label: 'Assignment Name', type: 'string', placeholder: 'e.g. Physics Lab 3' },
                { key: 'dueDate', label: 'Due Date', type: 'string', placeholder: '2026-06-15' },
                { key: 'points', label: 'Max Points possible', type: 'number', placeholder: '100' }
              ],
              actions: [
                { id: 'btn-post', label: 'Save Assignment', type: 'submit' }
              ]
            }
          ]
        }
      ]
    },
    api: {
      endpoints: [
        {
          id: 'get-assignments-list',
          path: '/api/assignments',
          method: 'GET',
          description: 'Fetch school classroom homework assignments and test scores and listings',
          requiredRole: 'Teacher',
          gatedByPremium: false,
          parameters: [],
          responseFields: [
            { name: 'id', type: 'number' },
            { name: 'title', type: 'string' },
            { name: 'dueDate', type: 'string' },
            { name: 'points', type: 'number' }
          ],
          successMockData: [
            { id: 1, title: 'Calculus Quiz 2 - Derivatives', dueDate: '2026-06-10', points: 100 },
            { id: 2, title: 'History Paper - Industrial Revolution', dueDate: '2026-06-18', points: 50 },
            { id: 3, title: 'Chemistry Lab - Organic Compounds', dueDate: '2026-06-25', points: 200 }
          ]
        },
        {
          id: 'create-assignment',
          path: '/api/assignments',
          method: 'POST',
          description: 'Establish record for a school assignment',
          requiredRole: 'Teacher',
          gatedByPremium: false,
          parameters: [
            { name: 'title', in: 'body', type: 'string', required: true }
          ],
          responseFields: [{ name: 'id', type: 'number' }],
          successMockData: { id: 4 }
        },
        {
          id: 'school-stats-metric',
          path: '/api/school/stats',
          method: 'GET',
          description: 'General metrics on attendance rates and scoring aggregates',
          requiredRole: 'Teacher',
          gatedByPremium: false,
          parameters: [],
          responseFields: [
            { name: 'avgGpa', type: 'number' },
            { name: 'studentAttendanceRate', type: 'string' }
          ],
          successMockData: { avgGpa: 3.42, studentAttendanceRate: '94.8%' }
        }
      ]
    },
    db: {
      tables: [
        {
          id: 't-assignments',
          name: 'assignments',
          columns: [
            { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false },
            { name: 'title', type: 'VARCHAR', isPrimaryKey: false, isNullable: false },
            { name: 'dueDate', type: 'VARCHAR', isPrimaryKey: false, isNullable: false },
            { name: 'points', type: 'INTEGER', isPrimaryKey: false, isNullable: false }
          ],
          relationships: []
        }
      ]
    },
    auth: {
      roles: ['Student', 'Teacher', 'Admin'],
      rules: [
        { role: 'Student', permissions: ['read:assignments'], allowedPages: ['/dashboard'] },
        { role: 'Teacher', permissions: ['all:assignments'], allowedPages: ['/dashboard', '/actions'] },
        { role: 'Admin', permissions: ['all:school'], allowedPages: ['/dashboard', '/actions'] }
      ],
      premiumGating: { enabled: false, featuresGated: [] }
    }
  },

  helpdesk: {
    ui: {
      pages: [
        {
          id: 'tickets-dashboard',
          title: 'Ticketing Dashboard',
          url: '/dashboard',
          requiredRole: 'SupportAgent',
          layout: 'dashboard',
          components: [
            {
              id: 'ticketing-charts',
              type: 'chart',
              label: 'Resolution Status Distribution',
              apiEndpoint: '/api/tickets/categories'
            },
            {
              id: 'tickets-table',
              type: 'table',
              label: 'Customer Support Tickets List',
              apiEndpoint: '/api/tickets'
            }
          ]
        },
        {
          id: 'file-ticket-page',
          title: 'File a Support Ticket Request',
          url: '/create-ticket',
          layout: 'form-split',
          components: [
            {
              id: 'submit-ticket-form',
              type: 'form',
              label: 'Open Client Support Thread',
              apiEndpoint: '/api/tickets',
              fields: [
                { key: 'subject', label: 'Problem Subject', type: 'string', placeholder: 'Unable to login to portal' },
                { key: 'category', label: 'Concern Area', type: 'select', options: ['Account', 'Billing', 'Bug', 'Hardware'] },
                { key: 'description', label: 'Describe Issue', type: 'textarea', placeholder: 'Provide full contextual report here...' }
              ],
              actions: [
                { id: 'btn-ticket-sub', label: 'Submit Ticket Request', type: 'submit' }
              ]
            }
          ]
        }
      ]
    },
    api: {
      endpoints: [
        {
          id: 'get-tickets',
          path: '/api/tickets',
          method: 'GET',
          description: 'Get tickets list',
          gatedByPremium: false,
          parameters: [],
          responseFields: [
            { name: 'id', type: 'number' },
            { name: 'subject', type: 'string' },
            { name: 'category', type: 'string' },
            { name: 'status', type: 'string' }
          ],
          successMockData: [
            { id: 101, subject: 'API endpoint auth failure', category: 'Bug', status: 'In Progress' },
            { id: 102, subject: 'Question about premium pricing tier', category: 'Billing', status: 'Open' },
            { id: 103, subject: 'Forgotten credentials on app launch', category: 'Account', status: 'Closed' }
          ]
        },
        {
          id: 'post-ticket',
          path: '/api/tickets',
          method: 'POST',
          description: 'Submit an issue ticket',
          gatedByPremium: false,
          parameters: [
            { name: 'subject', in: 'body', type: 'string', required: true }
          ],
          responseFields: [{ name: 'id', type: 'number' }],
          successMockData: { id: 104 }
        },
        {
          id: 'get-categories',
          path: '/api/tickets/categories',
          method: 'GET',
          description: 'Retrieve statistical category distribution',
          gatedByPremium: false,
          parameters: [],
          responseFields: [{ name: 'name', type: 'string' }, { name: 'value', type: 'number' }],
          successMockData: [
            { name: 'Billing Issues', value: 18 },
            { name: 'Software Bugs', value: 44 },
            { name: 'General Questions', value: 38 }
          ]
        }
      ]
    },
    db: {
      tables: [
        {
          id: 't-tickets',
          name: 'tickets',
          columns: [
            { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false },
            { name: 'subject', type: 'VARCHAR', isPrimaryKey: false, isNullable: false },
            { name: 'category', type: 'VARCHAR', isPrimaryKey: false, isNullable: false },
            { name: 'status', type: 'VARCHAR', isPrimaryKey: false, isNullable: false }
          ],
          relationships: []
        }
      ]
    },
    auth: {
      roles: ['Customer', 'SupportAgent', 'Admin'],
      rules: [
        { role: 'Customer', permissions: ['create:tickets'], allowedPages: ['/create-ticket'] },
        { role: 'SupportAgent', permissions: ['all:tickets'], allowedPages: ['/dashboard', '/create-ticket'] },
        { role: 'Admin', permissions: ['admin:all'], allowedPages: ['/dashboard', '/create-ticket'] }
      ],
      premiumGating: { enabled: false, featuresGated: [] }
    }
  },

  gym: {
    ui: {
      pages: [
        {
          id: 'gym-classes',
          title: 'Class Schedules & Booking',
          url: '/dashboard',
          layout: 'list-view',
          components: [
            {
              id: 'upcoming-sessions',
              type: 'table',
              label: 'Fitness Course Timelines',
              apiEndpoint: '/api/classes'
            }
          ]
        }
      ]
    },
    api: {
      endpoints: [
        {
          id: 'fetch-gym-lessons',
          path: '/api/classes',
          method: 'GET',
          description: 'Log active courses and training sessions',
          gatedByPremium: false,
          parameters: [],
          responseFields: [{ name: 'title', type: 'string' }, { name: 'instructor', type: 'string' }],
          successMockData: [
            { title: 'Morning Aerobics Block', instructor: 'Trainer Sarah' },
            { title: 'High-Intensity Cardio Blast', instructor: 'Trainer Bob' }
          ]
        }
      ]
    },
    db: {
      tables: [
        {
          id: 't-classes',
          name: 'classes',
          columns: [
            { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false },
            { name: 'title', type: 'VARCHAR', isPrimaryKey: false, isNullable: false },
            { name: 'instructor', type: 'VARCHAR', isPrimaryKey: false, isNullable: false }
          ],
          relationships: []
        }
      ]
    },
    auth: {
      roles: ['Member', 'Instructor', 'Admin'],
      rules: [{ role: 'Member', permissions: ['read:classes'], allowedPages: ['/dashboard'] }],
      premiumGating: { enabled: false, featuresGated: [] }
    }
  },

  telehealth: {
    ui: {
      pages: [
        {
          id: 'appointments-overview',
          title: 'Appointments Board',
          url: '/dashboard',
          layout: 'dashboard',
          components: [
            { id: 'appt-list', type: 'table', label: 'Video booking schedules', apiEndpoint: '/api/appointments' }
          ]
        }
      ]
    },
    api: {
      endpoints: [
        {
          id: 'get-consults',
          path: '/api/appointments',
          method: 'GET',
          description: 'Fetch consultations lists from clinic',
          gatedByPremium: false,
          parameters: [],
          responseFields: [{ name: 'patient', type: 'string' }, { name: 'doctor', type: 'string' }],
          successMockData: [
            { patient: 'David Vance', doctor: 'Dr. Gregory House' }
          ]
        }
      ]
    },
    db: {
      tables: [
        {
          id: 't-appts',
          name: 'appointments',
          columns: [
            { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false },
            { name: 'patient', type: 'VARCHAR', isPrimaryKey: false, isNullable: false },
            { name: 'doctor', type: 'VARCHAR', isPrimaryKey: false, isNullable: false }
          ],
          relationships: []
        }
      ]
    },
    auth: {
      roles: ['Patient', 'Doctor', 'Admin'],
      rules: [{ role: 'Patient', permissions: ['read:appointments'], allowedPages: ['/dashboard'] }],
      premiumGating: { enabled: false, featuresGated: [] }
    }
  },

  crypto: {
    ui: {
      pages: [
        {
          id: 'crypto-live',
          title: 'Fintech Portfolios Overview',
          url: '/dashboard',
          layout: 'dashboard',
          components: [
            { id: 'coins', type: 'table', label: 'Virtual Assets Pricing Tracker', apiEndpoint: '/api/coins' }
          ]
        }
      ]
    },
    api: {
      endpoints: [
        {
          id: 'get-coins-prices',
          path: '/api/coins',
          method: 'GET',
          description: 'Cryptocurrency tickers',
          gatedByPremium: false,
          parameters: [],
          responseFields: [{ name: 'coin', type: 'string' }, { name: 'price', type: 'string' }],
          successMockData: [
            { coin: 'Bitcoin (BTC)', price: '$94,200.50' },
            { coin: 'Ethereum (ETH)', price: '$3,105.10' }
          ]
        }
      ]
    },
    db: {
      tables: [
        {
          id: 't-coins',
          name: 'coins',
          columns: [
            { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false },
            { name: 'coin', type: 'VARCHAR', isPrimaryKey: false, isNullable: false },
            { name: 'price', type: 'DECIMAL', isPrimaryKey: false, isNullable: false }
          ],
          relationships: []
        }
      ]
    },
    auth: {
      roles: ['Guest', 'Trader', 'Admin'],
      rules: [{ role: 'Guest', permissions: ['read:coins'], allowedPages: ['/dashboard'] }],
      premiumGating: { enabled: false, featuresGated: [] }
    }
  },

  inventory: {
    ui: {
      pages: [
        {
          id: 'inventory-list',
          title: 'Inventory Audit Listings',
          url: '/dashboard',
          layout: 'list-view',
          components: [
            { id: 'goods', type: 'table', label: 'Warehouse Store Stocks', apiEndpoint: '/api/items' }
          ]
        }
      ]
    },
    api: {
      endpoints: [
        {
          id: 'get-goods',
          path: '/api/items',
          method: 'GET',
          description: 'Fetch supplier item stock ledgers',
          gatedByPremium: false,
          parameters: [],
          responseFields: [{ name: 'itemName', type: 'string' }, { name: 'stockQty', type: 'number' }],
          successMockData: [
            { itemName: 'RFID Scanners v2', stockQty: 240 },
            { itemName: 'Industrial Adhesive Cartons', stockQty: 18 }
          ]
        }
      ]
    },
    db: {
      tables: [
        {
          id: 't-items',
          name: 'items',
          columns: [
            { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false },
            { name: 'itemName', type: 'VARCHAR', isPrimaryKey: false, isNullable: false },
            { name: 'stockQty', type: 'INTEGER', isPrimaryKey: false, isNullable: false }
          ],
          relationships: []
        }
      ]
    },
    auth: {
      roles: ['Worker', 'Admin'],
      rules: [{ role: 'Worker', permissions: ['read:items'], allowedPages: ['/dashboard'] }],
      premiumGating: { enabled: false, featuresGated: [] }
    }
  },

  property: {
    ui: {
      pages: [
        {
          id: 'dwellings',
          title: 'Property Portals Dashboard',
          url: '/dashboard',
          layout: 'dashboard',
          components: [
            { id: 'leases', type: 'table', label: 'Active Leased Dwellings', apiEndpoint: '/api/rentals' }
          ]
        }
      ]
    },
    api: {
      endpoints: [
        {
          id: 'get-rentals',
          path: '/api/rentals',
          method: 'GET',
          description: 'Fetch registered rent units lists',
          gatedByPremium: false,
          parameters: [],
          responseFields: [{ name: 'tenant', type: 'string' }, { name: 'rentAmt', type: 'number' }],
          successMockData: [
            { tenant: 'Frankie Miller', rentAmt: 1950 }
          ]
        }
      ]
    },
    db: {
      tables: [
        {
          id: 't-rentals',
          name: 'rentals',
          columns: [
            { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false },
            { name: 'tenant', type: 'VARCHAR', isPrimaryKey: false, isNullable: false },
            { name: 'rentAmt', type: 'INTEGER', isPrimaryKey: false, isNullable: false }
          ],
          relationships: []
        }
      ]
    },
    auth: {
      roles: ['Tenant', 'Owner', 'Admin'],
      rules: [{ role: 'Tenant', permissions: ['read:rentals'], allowedPages: ['/dashboard'] }],
      premiumGating: { enabled: false, featuresGated: [] }
    }
  },

  coworking: {
    ui: {
      pages: [
        {
          id: 'rooms-bookings',
          title: 'Office desk bookings',
          url: '/dashboard',
          layout: 'list-view',
          components: [
            { id: 'desks', type: 'table', label: 'Allocated office desks', apiEndpoint: '/api/desks' }
          ]
        }
      ]
    },
    api: {
      endpoints: [
        {
          id: 'get-desks',
          path: '/api/desks',
          method: 'GET',
          description: 'Fetch desks',
          gatedByPremium: false,
          parameters: [],
          responseFields: [{ name: 'deskNum', type: 'string' }],
          successMockData: [{ deskNum: 'Desk A204' }]
        }
      ]
    },
    db: {
      tables: [
        {
          id: 't-desks',
          name: 'desks',
          columns: [
            { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false },
            { name: 'deskNum', type: 'VARCHAR', isPrimaryKey: false, isNullable: false }
          ],
          relationships: []
        }
      ]
    },
    auth: {
      roles: ['Guest', 'Staff', 'Admin'],
      rules: [{ role: 'Guest', permissions: ['read:desks'], allowedPages: ['/dashboard'] }],
      premiumGating: { enabled: false, featuresGated: [] }
    }
  },

  defaultApp: {
    ui: {
      pages: [
        {
          id: 'welcome-dashboard',
          title: 'System Manager Panel',
          url: '/dashboard',
          layout: 'dashboard',
          components: [
            { id: 'system-stats', type: 'stats', label: 'General Application statistics', apiEndpoint: '/api/stats' }
          ]
        }
      ]
    },
    api: {
      endpoints: [
        {
          id: 'get-stats',
          path: '/api/stats',
          method: 'GET',
          description: 'Fetch general stats metrics',
          gatedByPremium: false,
          parameters: [],
          responseFields: [{ name: 'totalInquiries', type: 'number' }],
          successMockData: { totalInquiries: 384 }
        }
      ]
    },
    db: {
      tables: [
        {
          id: 't-stats',
          name: 'stats',
          columns: [
            { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false },
            { name: 'totalInquiries', type: 'INTEGER', isPrimaryKey: false, isNullable: false }
          ],
          relationships: []
        }
      ]
    },
    auth: {
      roles: ['User', 'Admin'],
      rules: [{ role: 'User', permissions: ['read:stats'], allowedPages: ['/dashboard'] }],
      premiumGating: { enabled: false, featuresGated: [] }
    }
  }
};
