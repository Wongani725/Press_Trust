import type {
    District,
    School,
    Program,
    AcademicPeriod,
    ItemCategory,
    Beneficiary,
    Award,
    Disbursement,
    AcademicPerformance,
    InterventionCase,
    MonitoringVisit,
    NotificationTemplate,
    NotificationLogEntry,
    AuditLogEntry,
    ImportBatch,
    ReportTemplate,
    ExportLogEntry,
  } from "@/types";
  
  export const CURRENCY = "MWK";
  
  // ROLES/USERS are no longer used to drive login (see web/src/store/session-store.ts, which
  // authenticates against the real backend) — kept only as historical reference/removed from
  // active imports. The real seeded roles are in web/src/config/roles.ts.
  
  export const DISTRICTS: District[] = [
    { id: "d-lilongwe", name: "Lilongwe", region: "Central Region" },
    { id: "d-zomba", name: "Zomba", region: "Southern Region" },
  ];
  
  export const SCHOOLS: School[] = [
    {
      id: "sch-lgss",
      name: "Lilongwe Girls' Secondary School",
      type: "Secondary",
      districtId: "d-lilongwe",
      location: "Area 18, Lilongwe",
      contactPerson: "Mrs. Jane Kachingwe",
      phone: "+265 991 234 001",
      email: "admin@lgss.edu.mw",
      registrationNumber: "MOE-SEC-1042",
      status: "Active",
      bankAccount: { bankName: "National Bank of Malawi", branch: "Capital City Branch", accountNumber: "1002034455", status: "Active" },
    },
    {
      id: "sch-smc",
      name: "St. Monica's CDSS",
      type: "CDSS",
      districtId: "d-zomba",
      location: "Chinamwali, Zomba",
      contactPerson: "Mr. Peter Chirambo",
      phone: "+265 991 234 002",
      email: "info@stmonicacdss.edu.mw",
      registrationNumber: "MOE-CDSS-0871",
      status: "Active",
      bankAccount: { bankName: "Standard Bank Malawi", branch: "Zomba Branch", accountNumber: "8820019933", status: "Active" },
    },
    {
      id: "sch-kap",
      name: "Kamuzu Academy Primary",
      type: "Primary",
      districtId: "d-lilongwe",
      location: "Mtunthama, Lilongwe",
      contactPerson: "Mrs. Esther Mvula",
      phone: "+265 991 234 003",
      email: "office@kamuzuacademy.edu.mw",
      registrationNumber: "MOE-PRI-2210",
      status: "Active",
      bankAccount: { bankName: "FDH Bank", branch: "Lilongwe Branch", accountNumber: "5501122390", status: "Active" },
    },
  ];
  
  export const ACADEMIC_PERIODS: AcademicPeriod[] = [
    { id: "ap-2025-t1", year: "2025", term: "Term 1", label: "2025 · Term 1" },
    { id: "ap-2025-t2", year: "2025", term: "Term 2", label: "2025 · Term 2" },
    { id: "ap-2025-t3", year: "2025", term: "Term 3", label: "2025 · Term 3" },
    { id: "ap-2026-t1", year: "2026", term: "Term 1", label: "2026 · Term 1" },
    { id: "ap-2026-t2", year: "2026", term: "Term 2", label: "2026 · Term 2" },
  ];
  
  export const ITEM_CATEGORIES: ItemCategory[] = ["Fees", "Boarding", "Exam Fees", "Uniform", "Books", "Transport", "Shoes", "Other"];
  
  export const PROGRAMS: Program[] = [
    {
      id: "prog-secondary-2026",
      name: "Press Trust Secondary Scholarship 2026",
      description: "Full tuition, boarding and learning materials support for vulnerable secondary school students.",
      academicYear: "2026",
      applicationOpenDate: "2026-01-05",
      applicationCloseDate: "2026-02-28",
      budgetCeiling: 20_000_000,
      budgetUtilized: 0,
      fundingSources: ["Press Trust Endowment Fund"],
      requiredDocuments: ["Birth Certificate", "Proof of School Enrollment", "Guardian National ID", "Household Means Assessment"],
      awardType: "Renewable",
      status: "Open",
    },
    {
      id: "prog-primary-2025",
      name: "Press Trust Primary Support 2025",
      description: "Uniform, books and transport support for orphaned and vulnerable primary school children.",
      academicYear: "2025",
      applicationOpenDate: "2025-01-06",
      applicationCloseDate: "2025-02-20",
      budgetCeiling: 8_000_000,
      budgetUtilized: 4_950_000,
      fundingSources: ["Press Trust Endowment Fund", "Global Education Partners"],
      requiredDocuments: ["Birth Certificate", "Proof of School Enrollment"],
      awardType: "One-off",
      status: "Closed",
    },
  ];
  
  export const FUNDING_SOURCES = ["Press Trust Endowment Fund", "Global Education Partners", "Ministry of Education Bursary Fund"];
  
  // ---------------------------------------------------------------------------
  // Beneficiaries
  // ---------------------------------------------------------------------------
  
  const docSet = (overrides: Partial<Record<string, "Pending" | "Verified" | "Rejected" | "Missing">> = {}) => {
    const base: { id: string; name: string }[] = [
      { id: "doc-birth", name: "Birth Certificate" },
      { id: "doc-enroll", name: "Proof of School Enrollment" },
      { id: "doc-guardian-id", name: "Guardian National ID" },
      { id: "doc-means", name: "Household Means Assessment" },
    ];
    return base.map((d) => ({
      id: `${d.id}`,
      name: d.name,
      status: overrides[d.id] ?? "Verified",
      uploadedAt: "2026-03-01",
      expiryDate: undefined,
      version: 1,
    }));
  };
  
  export const BENEFICIARIES: Beneficiary[] = [
    // Already Active, existing award + prior disbursement (M&E / at-risk chain support)
    {
      id: "ben-chikondi",
      beneficiaryId: "PT-2025-0001",
      nationalId: "MW-19082212345",
      firstName: "Chikondi",
      lastName: "Banda",
      dob: "2012-08-22",
      gender: "Female",
      districtId: "d-lilongwe",
      address: "Plot 44, Area 25, Lilongwe",
      phone: "+265 888 001 122",
      guardianName: "Esther Banda",
      guardianRelationship: "Mother",
      guardianPhone: "+265 888 001 123",
      guardianEmail: "esther.banda@example.mw",
      schoolId: "sch-lgss",
      programId: "prog-secondary-2026",
      academicYear: "2026",
      status: "Active",
      importDate: "2026-01-20",
      validationStatus: "Accepted",
      validationConfirmedBy: "Emmanuel Phiri",
      onboardingApprovedBy: "Linda Mbewe",
      documents: docSet(),
      statusHistory: [
        { id: "sh-1", status: "Imported", changedBy: "Emmanuel Phiri", changedAt: "2026-01-20T09:00:00" },
        { id: "sh-2", status: "Pending Onboarding", changedBy: "Emmanuel Phiri", changedAt: "2026-01-22T10:00:00" },
        { id: "sh-3", status: "Active", changedBy: "Linda Mbewe", changedAt: "2026-01-25T14:00:00" },
      ],
    },
    // Second-term at-risk, ready to terminate live in the demo
    {
      id: "ben-mphatso",
      beneficiaryId: "PT-2025-0002",
      nationalId: "MW-19070533221",
      firstName: "Mphatso",
      lastName: "Phiri",
      dob: "2011-07-05",
      gender: "Male",
      districtId: "d-zomba",
      address: "Chinamwali Village, Zomba",
      phone: "+265 888 002 233",
      guardianName: "Grace Phiri",
      guardianRelationship: "Aunt",
      guardianPhone: "+265 888 002 234",
      guardianEmail: "grace.phiri@example.mw",
      schoolId: "sch-smc",
      programId: "prog-secondary-2026",
      academicYear: "2026",
      status: "Active",
      importDate: "2026-01-18",
      validationStatus: "Accepted",
      validationConfirmedBy: "Emmanuel Phiri",
      onboardingApprovedBy: "Linda Mbewe",
      documents: docSet(),
      statusHistory: [
        { id: "sh-1", status: "Imported", changedBy: "Emmanuel Phiri", changedAt: "2026-01-18T09:00:00" },
        { id: "sh-2", status: "Pending Onboarding", changedBy: "Emmanuel Phiri", changedAt: "2026-01-19T10:00:00" },
        { id: "sh-3", status: "Active", changedBy: "Linda Mbewe", changedAt: "2026-01-21T14:00:00" },
      ],
      atRisk: {
        reason: "Average score 38% — below 50% continuation threshold for two consecutive terms",
        flaggedAt: "2026-06-10T10:00:00",
        flaggedBy: "System (auto-flag)",
        auto: true,
        warningIssued: true,
      },
    },
    // Clean accepted import row, walked through onboarding live in the demo
    {
      id: "ben-dan",
      beneficiaryId: "PT-2026-0101",
      nationalId: "MW-20101044556",
      firstName: "Dan",
      lastName: "Chirwa",
      dob: "2013-04-10",
      gender: "Male",
      districtId: "d-lilongwe",
      address: "Area 36, Lilongwe",
      phone: "",
      guardianName: "Susan Chirwa",
      guardianRelationship: "Mother",
      guardianPhone: "+265 888 003 344",
      guardianEmail: "susan.chirwa@example.mw",
      schoolId: "sch-lgss",
      programId: "prog-secondary-2026",
      academicYear: "2026",
      status: "Imported",
      importDate: "2026-07-20",
      validationStatus: "Accepted",
      documents: docSet({ "doc-means": "Missing" }),
      statusHistory: [{ id: "sh-1", status: "Imported", changedBy: "Emmanuel Phiri", changedAt: "2026-07-20T09:00:00" }],
    },
    {
      id: "ben-grace-mwale",
      beneficiaryId: "PT-2026-0102",
      nationalId: "MW-20111255667",
      firstName: "Grace",
      lastName: "Mwale",
      dob: "2012-11-12",
      gender: "Female",
      districtId: "d-lilongwe",
      address: "Area 49, Lilongwe",
      phone: "+265 888 004 455",
      guardianName: "James Mwale",
      guardianRelationship: "Father",
      guardianPhone: "+265 888 004 456",
      guardianEmail: "james.mwale@example.mw",
      schoolId: "sch-lgss",
      programId: "prog-secondary-2026",
      academicYear: "2026",
      status: "Imported",
      importDate: "2026-07-20",
      validationStatus: "Accepted",
      documents: docSet({ "doc-birth": "Pending", "doc-means": "Missing" }),
      statusHistory: [{ id: "sh-1", status: "Imported", changedBy: "Emmanuel Phiri", changedAt: "2026-07-20T09:00:00" }],
    },
    {
      id: "ben-isaac",
      beneficiaryId: "PT-2026-0103",
      nationalId: "MW-20090877889",
      firstName: "Isaac",
      lastName: "Kamanga",
      dob: "2012-09-08",
      gender: "Male",
      districtId: "d-zomba",
      address: "Chinamwali, Zomba",
      phone: "+265 888 005 566",
      guardianName: "Ruth Kamanga",
      guardianRelationship: "Mother",
      guardianPhone: "+265 888 005 567",
      guardianEmail: "ruth.kamanga@example.mw",
      schoolId: "sch-smc",
      programId: "prog-secondary-2026",
      academicYear: "2026",
      status: "Pending Onboarding",
      importDate: "2026-07-15",
      validationStatus: "Accepted",
      validationConfirmedBy: "Emmanuel Phiri",
      documents: docSet({ "doc-means": "Pending" }),
      statusHistory: [
        { id: "sh-1", status: "Imported", changedBy: "Emmanuel Phiri", changedAt: "2026-07-15T09:00:00" },
        { id: "sh-2", status: "Pending Onboarding", changedBy: "Emmanuel Phiri", changedAt: "2026-07-16T09:00:00" },
      ],
    },
    {
      id: "ben-thoko",
      beneficiaryId: "PT-2026-0104",
      nationalId: "MW-20120399001",
      firstName: "Thoko",
      lastName: "Nyirenda",
      dob: "2012-03-09",
      gender: "Female",
      districtId: "d-lilongwe",
      address: "Area 25, Lilongwe",
      phone: "+265 888 006 677",
      guardianName: "Agnes Nyirenda",
      guardianRelationship: "Mother",
      guardianPhone: "+265 888 006 678",
      guardianEmail: "agnes.nyirenda@example.mw",
      schoolId: "sch-kap",
      programId: "prog-secondary-2026",
      academicYear: "2026",
      status: "Pending Onboarding",
      importDate: "2026-07-15",
      validationStatus: "Accepted",
      validationConfirmedBy: "Emmanuel Phiri",
      exceptionFlag: { reason: "Guardian phone number could not be verified via SMS gateway", flaggedBy: "Emmanuel Phiri", flaggedAt: "2026-07-17T11:30:00", resolved: false },
      documents: docSet({ "doc-guardian-id": "Rejected" }),
      statusHistory: [
        { id: "sh-1", status: "Imported", changedBy: "Emmanuel Phiri", changedAt: "2026-07-15T09:00:00" },
        { id: "sh-2", status: "Pending Onboarding", changedBy: "Emmanuel Phiri", changedAt: "2026-07-16T09:00:00" },
      ],
    },
    {
      id: "ben-patricia",
      beneficiaryId: "PT-2025-0087",
      nationalId: "MW-20130612223",
      firstName: "Patricia",
      lastName: "Zulu",
      dob: "2013-06-01",
      gender: "Female",
      districtId: "d-zomba",
      address: "Chinamwali, Zomba",
      phone: "+265 888 007 788",
      guardianName: "Peter Zulu",
      guardianRelationship: "Father",
      guardianPhone: "+265 888 007 789",
      guardianEmail: "peter.zulu@example.mw",
      schoolId: "sch-smc",
      programId: "prog-primary-2025",
      academicYear: "2025",
      status: "Completed",
      importDate: "2025-01-25",
      validationStatus: "Accepted",
      validationConfirmedBy: "Emmanuel Phiri",
      onboardingApprovedBy: "Linda Mbewe",
      documents: docSet(),
      statusHistory: [
        { id: "sh-1", status: "Imported", changedBy: "Emmanuel Phiri", changedAt: "2025-01-25T09:00:00" },
        { id: "sh-2", status: "Active", changedBy: "Linda Mbewe", changedAt: "2025-01-28T09:00:00" },
        { id: "sh-3", status: "Completed", reason: "Completed Standard 8, transitioning to secondary", changedBy: "Precious Gondwe", changedAt: "2025-12-10T09:00:00" },
      ],
    },
  ];
  
  // ---------------------------------------------------------------------------
  // Awards
  // ---------------------------------------------------------------------------
  
  export const AWARDS: Award[] = [
    {
      id: "awd-chikondi-1",
      beneficiaryId: "ben-chikondi",
      programId: "prog-secondary-2026",
      fundingSource: "Press Trust Endowment Fund",
      amount: 450_000,
      disbursed: 150_000,
      startDate: "2026-01-25",
      endDate: "2026-12-15",
      conditions: "Maintain 50% average and 80% attendance each term.",
      awardType: "Renewable",
      status: "Active",
      letterGenerated: true,
    },
    {
      id: "awd-mphatso-1",
      beneficiaryId: "ben-mphatso",
      programId: "prog-secondary-2026",
      fundingSource: "Press Trust Endowment Fund",
      amount: 450_000,
      disbursed: 300_000,
      startDate: "2026-01-21",
      endDate: "2026-12-15",
      conditions: "Maintain 50% average and 80% attendance each term.",
      awardType: "Renewable",
      status: "Active",
      letterGenerated: true,
    },
    {
      id: "awd-patricia-1",
      beneficiaryId: "ben-patricia",
      programId: "prog-primary-2025",
      fundingSource: "Global Education Partners",
      amount: 120_000,
      disbursed: 120_000,
      startDate: "2025-01-28",
      endDate: "2025-12-10",
      conditions: "One-off support for the 2025 academic year.",
      awardType: "One-off",
      status: "Closed",
      letterGenerated: true,
    },
  ];
  
  // ---------------------------------------------------------------------------
  // Disbursements
  // ---------------------------------------------------------------------------
  
  export const DISBURSEMENTS: Disbursement[] = [
    {
      id: "dis-1001",
      awardId: "awd-chikondi-1",
      beneficiaryId: "ben-chikondi",
      category: "Fees",
      payeeType: "School",
      payeeName: "Lilongwe Girls' Secondary School",
      amount: 150_000,
      academicPeriodId: "ap-2026-t1",
      notes: "Term 1 tuition fees",
      status: "Reconciled",
      requestedBy: "Joseph Kalua",
      requestedAt: "2026-02-02T09:00:00",
      approvedBy: "Ruth Nkhoma",
      approvedAt: "2026-02-03T10:30:00",
      paidAt: "2026-02-05T09:00:00",
      evidenceFileName: "voucher-1001.pdf",
      reconciledAt: "2026-02-20T09:00:00",
    },
    {
      id: "dis-1002",
      awardId: "awd-mphatso-1",
      beneficiaryId: "ben-mphatso",
      category: "Fees",
      payeeType: "School",
      payeeName: "St. Monica's CDSS",
      amount: 150_000,
      academicPeriodId: "ap-2026-t1",
      notes: "Term 1 tuition fees",
      status: "Reconciled",
      requestedBy: "Joseph Kalua",
      requestedAt: "2026-02-02T09:15:00",
      approvedBy: "Ruth Nkhoma",
      approvedAt: "2026-02-03T10:35:00",
      paidAt: "2026-02-05T09:10:00",
      evidenceFileName: "voucher-1002.pdf",
      reconciledAt: "2026-02-20T09:05:00",
    },
    {
      id: "dis-1003",
      awardId: "awd-mphatso-1",
      beneficiaryId: "ben-mphatso",
      category: "Boarding",
      payeeType: "School",
      payeeName: "St. Monica's CDSS",
      amount: 150_000,
      academicPeriodId: "ap-2026-t2",
      notes: "Term 2 boarding fees",
      status: "Paid",
      requestedBy: "Joseph Kalua",
      requestedAt: "2026-05-05T09:00:00",
      approvedBy: "Ruth Nkhoma",
      approvedAt: "2026-05-06T09:00:00",
      paidAt: "2026-05-08T09:00:00",
      evidenceFileName: "voucher-1003.pdf",
    },
    {
      id: "dis-1004",
      awardId: "awd-patricia-1",
      beneficiaryId: "ben-patricia",
      category: "Uniform",
      payeeType: "Vendor",
      payeeName: "Zomba School Outfitters",
      amount: 40_000,
      academicPeriodId: "ap-2025-t1",
      notes: "School uniform set",
      status: "Reconciled",
      requestedBy: "Joseph Kalua",
      requestedAt: "2025-02-10T09:00:00",
      approvedBy: "Ruth Nkhoma",
      approvedAt: "2025-02-11T09:00:00",
      paidAt: "2025-02-14T09:00:00",
      evidenceFileName: "voucher-1004.pdf",
      reconciledAt: "2025-03-01T09:00:00",
    },
  ];
  
  // ---------------------------------------------------------------------------
  // Academic performance / M&E
  // ---------------------------------------------------------------------------
  
  export const ACADEMIC_PERFORMANCE: AcademicPerformance[] = [
    { id: "perf-1", beneficiaryId: "ben-chikondi", academicPeriodId: "ap-2026-t1", schoolId: "sch-lgss", average: 78, attendance: 96, progression: "Promoted", lockedFromDeletion: true, recordedBy: "Precious Gondwe", recordedAt: "2026-04-15T09:00:00" },
    { id: "perf-2", beneficiaryId: "ben-mphatso", academicPeriodId: "ap-2025-t3", schoolId: "sch-smc", average: 45, attendance: 70, progression: "Repeated", lockedFromDeletion: true, recordedBy: "Precious Gondwe", recordedAt: "2025-12-05T09:00:00" },
    { id: "perf-3", beneficiaryId: "ben-mphatso", academicPeriodId: "ap-2026-t1", schoolId: "sch-smc", average: 41, attendance: 68, progression: "Repeated", lockedFromDeletion: true, recordedBy: "Precious Gondwe", recordedAt: "2026-04-14T09:00:00" },
    { id: "perf-4", beneficiaryId: "ben-mphatso", academicPeriodId: "ap-2026-t2", schoolId: "sch-smc", average: 38, attendance: 64, progression: "Repeated", lockedFromDeletion: true, recordedBy: "Precious Gondwe", recordedAt: "2026-07-10T09:00:00" },
    { id: "perf-5", beneficiaryId: "ben-patricia", academicPeriodId: "ap-2025-t3", schoolId: "sch-smc", average: 82, attendance: 98, progression: "Completed", lockedFromDeletion: true, recordedBy: "Precious Gondwe", recordedAt: "2025-12-05T09:00:00" },
  ];
  
  export const INTERVENTIONS: InterventionCase[] = [
    {
      id: "case-1",
      beneficiaryId: "ben-mphatso",
      description: "Home visit to assess attendance barriers and household support needs following repeated poor performance.",
      assignedOfficer: "Precious Gondwe",
      dueDate: "2026-07-30",
      status: "In Progress",
      createdAt: "2026-06-11T09:00:00",
      updates: [{ note: "Initial home visit scheduled with guardian.", by: "Precious Gondwe", at: "2026-06-12T09:00:00" }],
    },
  ];
  
  export const MONITORING_VISITS: MonitoringVisit[] = [
    {
      id: "visit-1",
      beneficiaryId: "ben-mphatso",
      visitDate: "2026-06-20",
      visitedBy: "Precious Gondwe",
      findings: "Guardian reports beneficiary is assisting with farming after school, reducing study time. School confirms irregular attendance.",
      followUpActions: "Discuss chore-sharing arrangement with guardian; recommend after-school study group.",
      attachments: ["visit-report-1.pdf"],
    },
    {
      id: "visit-2",
      schoolId: "sch-lgss",
      visitDate: "2026-05-14",
      visitedBy: "Precious Gondwe",
      findings: "General program compliance visit — records and boarding facilities in order.",
      followUpActions: "None required.",
      attachments: [],
    },
  ];
  
  // ---------------------------------------------------------------------------
  // Notifications
  // ---------------------------------------------------------------------------
  
  export const NOTIFICATION_TEMPLATES: NotificationTemplate[] = [
    { id: "tmpl-1", name: "Submission Confirmation", event: "Beneficiary Import Accepted", subject: "Your application has been received", body: "Dear {{guardianName}}, we confirm receipt of {{beneficiaryName}}'s application to {{programName}}.", active: true },
    { id: "tmpl-2", name: "Decision Notification", event: "Onboarding Decision", subject: "Update on your Press Trust application", body: "Dear {{guardianName}}, the status of {{beneficiaryName}}'s application is now {{status}}.", active: true },
    { id: "tmpl-3", name: "Missing Documents", event: "Document Rejected", subject: "Action required: missing documents", body: "Dear {{guardianName}}, please resubmit the following document(s) for {{beneficiaryName}}: {{documentList}}.", active: true },
    { id: "tmpl-4", name: "Renewal Reminder", event: "Award Renewal Due", subject: "Your Press Trust award is due for renewal", body: "Dear {{guardianName}}, {{beneficiaryName}}'s award period ends on {{endDate}}. Renewal review is underway.", active: true },
    { id: "tmpl-5", name: "Payment Update", event: "Disbursement Paid", subject: "Payment processed", body: "Dear {{payeeName}}, a payment of {{amount}} for {{beneficiaryName}} has been processed.", active: false },
  ];
  
  export const NOTIFICATION_LOG: NotificationLogEntry[] = [
    { id: "nlog-1", templateId: "tmpl-1", recipient: "esther.banda@example.mw", event: "Beneficiary Import Accepted", sentAt: "2026-01-20T09:05:00", status: "Sent" },
    { id: "nlog-2", templateId: "tmpl-2", recipient: "esther.banda@example.mw", event: "Onboarding Decision", sentAt: "2026-01-25T14:05:00", status: "Sent" },
    { id: "nlog-3", templateId: "tmpl-5", recipient: "sch-lgss@example.mw", event: "Disbursement Paid", sentAt: "2026-02-05T09:05:00", status: "Sent" },
  ];
  
  // ---------------------------------------------------------------------------
  // Import batch (CSV upload demo)
  // ---------------------------------------------------------------------------
  
  export const IMPORT_BATCHES: ImportBatch[] = [
    {
      id: "imp-2026-07",
      fileName: "moe_beneficiary_intake_july2026.csv",
      programId: "prog-secondary-2026",
      academicYear: "2026",
      uploadedBy: "Emmanuel Phiri",
      uploadedAt: "2026-07-20T09:00:00",
      totalRows: 10,
      accepted: 5,
      rejected: 5,
      rows: [
        { rowNumber: 1, beneficiaryName: "Dan Chirwa", nationalId: "MW-20101044556", schoolName: "Lilongwe Girls' Secondary School", status: "Accepted", raw: { dob: "2013-04-10", district: "Lilongwe" } },
        { rowNumber: 2, beneficiaryName: "Grace Mwale", nationalId: "MW-20111255667", schoolName: "Lilongwe Girls' Secondary School", status: "Accepted", raw: { dob: "2012-11-12", district: "Lilongwe" } },
        { rowNumber: 3, beneficiaryName: "Isaac Kamanga", nationalId: "MW-20090877889", schoolName: "St. Monica's CDSS", status: "Accepted", raw: { dob: "2012-09-08", district: "Zomba" } },
        { rowNumber: 4, beneficiaryName: "Thoko Nyirenda", nationalId: "MW-20120399001", schoolName: "Kamuzu Academy Primary", status: "Accepted", raw: { dob: "2012-03-09", district: "Lilongwe" } },
        { rowNumber: 5, beneficiaryName: "Patricia Zulu", nationalId: "MW-20130612223", schoolName: "St. Monica's CDSS", status: "Accepted", raw: { dob: "2013-06-01", district: "Zomba" } },
        { rowNumber: 6, beneficiaryName: "Fatima Jere", nationalId: "MW-20140788112", schoolName: "St. Monica's CDSS", status: "Rejected", rejectionReason: "Missing required field: Guardian Phone", raw: { dob: "2014-02-01", district: "Zomba" } },
        { rowNumber: 7, beneficiaryName: "Peter Mvula", nationalId: "MW-20130455223", schoolName: "Lilongwe Girls' Secondary School", status: "Rejected", rejectionReason: "Missing required field: Date of Birth", raw: { dob: "", district: "Lilongwe" } },
        { rowNumber: 8, beneficiaryName: "Chikondi Banda", nationalId: "MW-19082212345", schoolName: "Lilongwe Girls' Secondary School", status: "Rejected", rejectionReason: "Duplicate: matches existing beneficiary PT-2025-0001", raw: { dob: "2012-08-22", district: "Lilongwe" } },
        { rowNumber: 9, beneficiaryName: "Blessings Kaunda", nationalId: "MW-20120933445", schoolName: "Nkhotakota Community Day School", status: "Rejected", rejectionReason: "School not found in master data", raw: { dob: "2012-09-15", district: "Nkhotakota" } },
        { rowNumber: 10, beneficiaryName: "James Banda", nationalId: "MW-20110600998", schoolName: "St. Monica's CDSS", status: "Rejected", rejectionReason: "Invalid date format: '31/02/2026' is not a valid calendar date", raw: { dob: "31/02/2026", district: "Zomba" } },
      ],
    },
  ];
  
  // ---------------------------------------------------------------------------
  // Audit log — traces the Chikondi Banda lifecycle end to end for the Auditor demo
  // ---------------------------------------------------------------------------
  
  export const AUDIT_LOG: AuditLogEntry[] = [
    { id: "aud-1", entityType: "Beneficiary", entityId: "ben-chikondi", entityLabel: "Chikondi Banda (PT-2025-0001)", action: "Imported via CSV batch imp-2025-01", performedBy: "Emmanuel Phiri", performedByRole: "Operations", timestamp: "2026-01-20T09:00:00" },
    { id: "aud-2", entityType: "Beneficiary", entityId: "ben-chikondi", entityLabel: "Chikondi Banda (PT-2025-0001)", action: "Confirmed Validation", performedBy: "Emmanuel Phiri", performedByRole: "Operations", timestamp: "2026-01-22T10:00:00", before: "Imported", after: "Pending Onboarding" },
    { id: "aud-3", entityType: "Beneficiary", entityId: "ben-chikondi", entityLabel: "Chikondi Banda (PT-2025-0001)", action: "Approved Onboarding & Activated", performedBy: "Linda Mbewe", performedByRole: "Operations", timestamp: "2026-01-25T14:00:00", before: "Pending Onboarding", after: "Active" },
    { id: "aud-4", entityType: "Award", entityId: "awd-chikondi-1", entityLabel: "Award AWD-CHIKONDI-1", action: "Award Created", performedBy: "Emmanuel Phiri", performedByRole: "Operations", timestamp: "2026-01-26T09:00:00" },
    { id: "aud-5", entityType: "Award", entityId: "awd-chikondi-1", entityLabel: "Award AWD-CHIKONDI-1", action: "Award Letter Generated & Activated", performedBy: "Emmanuel Phiri", performedByRole: "Operations", timestamp: "2026-01-26T09:30:00", before: "Draft", after: "Active" },
    { id: "aud-6", entityType: "Disbursement", entityId: "dis-1001", entityLabel: "Disbursement DIS-1001", action: "Request Created", performedBy: "Joseph Kalua", performedByRole: "Finance", timestamp: "2026-02-02T09:00:00" },
    { id: "aud-7", entityType: "Disbursement", entityId: "dis-1001", entityLabel: "Disbursement DIS-1001", action: "Approved", performedBy: "Ruth Nkhoma", performedByRole: "Finance", timestamp: "2026-02-03T10:30:00", before: "Requested", after: "Approved" },
    { id: "aud-8", entityType: "Disbursement", entityId: "dis-1001", entityLabel: "Disbursement DIS-1001", action: "Marked Paid (evidence: voucher-1001.pdf)", performedBy: "Joseph Kalua", performedByRole: "Finance", timestamp: "2026-02-05T09:00:00", before: "Approved", after: "Paid" },
    { id: "aud-9", entityType: "Disbursement", entityId: "dis-1001", entityLabel: "Disbursement DIS-1001", action: "Marked Reconciled", performedBy: "Ruth Nkhoma", performedByRole: "Finance", timestamp: "2026-02-20T09:00:00", before: "Paid", after: "Reconciled" },
    { id: "aud-10", entityType: "Academic Performance", entityId: "perf-1", entityLabel: "Chikondi Banda — 2026 Term 1", action: "Result Recorded (78% average)", performedBy: "Precious Gondwe", performedByRole: "ME", timestamp: "2026-04-15T09:00:00" },
  ];
  
  // ---------------------------------------------------------------------------
  // Reports
  // ---------------------------------------------------------------------------
  
  export const REPORT_TEMPLATES: ReportTemplate[] = [
    {
      id: "rpt-tmpl-1",
      name: "Program Budget Summary",
      createdBy: "Ruth Nkhoma",
      createdAt: "2026-03-01T09:00:00",
      rows: ["Program"],
      columns: ["Budget Ceiling", "Disbursed Total", "Remaining Balance"],
      filters: ["Academic Year"],
    },
  ];
  
  export const EXPORT_LOG: ExportLogEntry[] = [
    { id: "exp-1", reportName: "Disbursements — Press Trust Secondary Scholarship 2026", format: "PDF", exportedBy: "Ruth Nkhoma", exportedAt: "2026-07-10T09:00:00", filters: "Program=Secondary 2026" },
    { id: "exp-2", reportName: "Beneficiary Register", format: "Excel", exportedBy: "Frank Tembo", exportedAt: "2026-07-15T09:00:00", filters: "Status=Active" },
  ];
  