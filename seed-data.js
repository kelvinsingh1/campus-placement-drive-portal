/**
 * Campus Placement Management Portal - Initial Seed Mock Data
 * Provides comprehensive, realistic data for Students, Coordinators, Drives, Applications, Events & Notifications.
 */

window.SEED_DATA = {
  // Student Profiles
  students: [
    {
      id: "STU_2026_001",
      name: "Aarav Sharma",
      studentId: "2022CSB1042",
      email: "aarav.sharma@campus.edu",
      phone: "+91 98765 43210",
      course: "B.Tech",
      branch: "Computer Science & Engineering",
      graduationYear: 2026,
      cgpa: 8.75,
      skills: ["JavaScript", "Python", "React", "PostgreSQL", "Data Structures", "Docker"],
      projects: [
        {
          title: "High-Frequency Order Routing Engine",
          description: "Engineered a low-latency matching engine in C++ with memory-mapped files and asynchronous I/O.",
          link: "https://github.com/aarav/hft-engine"
        },
        {
          title: "Distributed Cache Visualizer",
          description: "Built an interactive visualization of consistent hashing and Raft consensus algorithms.",
          link: "https://github.com/aarav/cache-viz"
        }
      ]
    },
    {
      id: "STU_2026_002",
      name: "Priya Patel",
      studentId: "2022ITB1015",
      email: "priya.patel@campus.edu",
      phone: "+91 98765 43211",
      course: "B.Tech",
      branch: "Information Technology",
      graduationYear: 2026,
      cgpa: 7.80,
      skills: ["Java", "Spring Boot", "SQL", "Cloud Computing", "REST APIs"],
      projects: [
        {
          title: "Healthcare EHR System",
          description: "Role-based health records portal with encrypted patient data transfer.",
          link: "https://github.com/priya/health-ehr"
        }
      ]
    },
    {
      id: "STU_2026_003",
      name: "Rahul Verma",
      studentId: "2022ECB1088",
      email: "rahul.verma@campus.edu",
      phone: "+91 98765 43212",
      course: "B.Tech",
      branch: "Electronics & Communication",
      graduationYear: 2026,
      cgpa: 6.90,
      skills: ["Embedded C", "IoT", "Python", "MATLAB", "Microcontrollers"],
      projects: [
        {
          title: "Smart Grid Power Monitor",
          description: "IoT node transmitting telemetry data via MQTT to a central telemetry dashboard.",
          link: "https://github.com/rahul/smart-grid"
        }
      ]
    },
    {
      id: "STU_2026_004",
      name: "Ananya Iyer",
      studentId: "2022MEB1034",
      email: "ananya.iyer@campus.edu",
      phone: "+91 98765 43213",
      course: "B.Tech",
      branch: "Mechanical Engineering",
      graduationYear: 2026,
      cgpa: 8.20,
      skills: ["SolidWorks", "ANSYS", "Python for Automation", "Robotics Kinematics", "Additive Manufacturing"],
      projects: [
        {
          title: "Automated AGV Chassis Design",
          description: "Optimized structural chassis for autonomous warehouse vehicles with FEA stress analysis.",
          link: "https://github.com/ananya/agv-chassis"
        }
      ]
    },
    {
      id: "STU_2026_005",
      name: "Karan Malhotra",
      studentId: "2022CSB1090",
      email: "karan.malhotra@campus.edu",
      phone: "+91 98765 43214",
      course: "B.Tech",
      branch: "Computer Science & Engineering",
      graduationYear: 2026,
      cgpa: 9.15,
      skills: ["Algorithms", "Machine Learning", "PyTorch", "Rust", "FastAPI", "Kubernetes"],
      projects: [
        {
          title: "Quantized LLM Inference Runtime",
          description: "Optimized tensor matrix multiplication for quantized open-source LLMs.",
          link: "https://github.com/karan/llm-runtime"
        }
      ]
    }
  ],

  // Placement Coordinators
  coordinators: [
    {
      id: "COORD_001",
      name: "Dr. Meenakshi Sundaram",
      email: "placement.head@campus.edu",
      designation: "Head of Training & Placement",
      department: "University Career Services",
      phone: "+91 98111 22334"
    },
    {
      id: "COORD_002",
      name: "Prof. Rajesh Nair",
      email: "rajesh.nair@campus.edu",
      designation: "Assistant Placement Officer",
      department: "Engineering Placement Cell",
      phone: "+91 98111 22335"
    }
  ],

  // Placement Drives
  drives: [
    {
      id: "DRIVE_2026_001",
      companyName: "Apex Financial Technologies",
      companyLogo: "https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=100&h=100&fit=crop",
      website: "https://apexfintech.example.com",
      jobTitle: "Associate Software Engineer - Core Systems",
      description: "Apex Financial Technologies builds mission-critical low-latency algorithmic trading infrastructure and clearing gateways. We are seeking talented engineering graduates to contribute to our ultra-reliable distributed trading fabric.",
      responsibilities: [
        "Design, build, and optimize low-latency server components using C++ and Java.",
        "Implement resilient event-driven architectures with high throughput and microsecond predictability.",
        "Collaborate closely with quantitative researchers to automate execution models.",
        "Maintain unit, integration, and load testing harnesses."
      ],
      requiredSkills: ["C++ / Java", "Data Structures & Algorithms", "Operating Systems & Networking", "Multi-threading Concepts", "Relational Databases"],
      location: "Bengaluru, India (Hybrid)",
      ctc: "₹ 18.5 LPA",
      ctcNumeric: 1850000,
      employmentType: "Full-Time",
      minCgpa: 8.00,
      allowedBranches: [
        "Computer Science & Engineering",
        "Information Technology",
        "Electronics & Communication"
      ],
      graduationYear: 2026,
      deadline: "2026-12-10T23:59:59",
      status: "Published",
      selectionProcess: [
        "Online Coding Challenge & Computer Science Aptitude (90 Mins)",
        "Technical Round 1: Algorithms, Data Structures & Problem Solving",
        "Technical Round 2: System Design, OS Internals & Concurrency",
        "Leadership Principles & HR Evaluation"
      ],
      importantDates: {
        announcementDate: "2026-11-10",
        deadlineDate: "2026-12-10",
        assessmentDate: "2026-12-14",
        interviewDate: "2026-12-18"
      },
      createdAt: "2026-11-10T09:00:00"
    },
    {
      id: "DRIVE_2026_002",
      companyName: "CloudScale Networks",
      companyLogo: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=100&h=100&fit=crop",
      website: "https://cloudscale.example.com",
      jobTitle: "Cloud Infrastructure Engineer",
      description: "CloudScale provides multi-cloud orchestration and observability platforms for Fortune 500 enterprises. As a Cloud Infrastructure Engineer, you will engineer software-defined infrastructure automation.",
      responsibilities: [
        "Develop orchestration microservices using Go and Python.",
        "Manage automated CI/CD deployment pipelines on Kubernetes clusters.",
        "Build telemetry dashboards and automated incident remediation tools.",
        "Conduct performance profiling across distributed microservice graphs."
      ],
      requiredSkills: ["Python or Go", "Linux Systems", "Docker / Containers", "Networking Protocols", "Cloud Fundamentals"],
      location: "Hyderabad, India (On-site)",
      ctc: "₹ 14.5 LPA",
      ctcNumeric: 1450000,
      employmentType: "Full-Time",
      minCgpa: 7.50,
      allowedBranches: [
        "Computer Science & Engineering",
        "Information Technology"
      ],
      graduationYear: 2026,
      deadline: "2026-12-15T23:59:59",
      status: "Published",
      selectionProcess: [
        "Online Assessment: Aptitude, Data Structures & Networking",
        "Technical Discussion: Linux Fundamentals & System Architecture",
        "Managerial & Culture Fitment"
      ],
      importantDates: {
        announcementDate: "2026-11-12",
        deadlineDate: "2026-12-15",
        assessmentDate: "2026-12-19",
        interviewDate: "2026-12-22"
      },
      createdAt: "2026-11-12T10:30:00"
    },
    {
      id: "DRIVE_2026_003",
      companyName: "Veritas Quantum Computing",
      companyLogo: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&h=100&fit=crop",
      website: "https://veritasquantum.example.com",
      jobTitle: "Software Engineer - Quantum Simulation",
      description: "Veritas Quantum builds high-performance hybrid classical-quantum software compilers and emulators. This role requires exceptional analytical prowess and algorithmic rigor.",
      responsibilities: [
        "Implement quantum circuit optimization passes using graph rewrite systems.",
        "Optimize distributed simulator backends leveraging GPU acceleration (CUDA).",
        "Contribute to open-source quantum programming frameworks."
      ],
      requiredSkills: ["Modern C++ (17/20)", "Linear Algebra & Graph Algorithms", "Python", "GPU Programming (Bonus)"],
      location: "Bengaluru, India (On-site)",
      ctc: "₹ 24.0 LPA",
      ctcNumeric: 2400000,
      employmentType: "Full-Time",
      minCgpa: 8.50,
      allowedBranches: [
        "Computer Science & Engineering"
      ],
      graduationYear: 2026,
      deadline: "2026-12-05T23:59:59",
      status: "Published",
      selectionProcess: [
        "Math & Algorithmic Problem Solving Test",
        "Code Walkthrough & Data Structures Round",
        "Deep Dive Research/Project Presentation",
        "Final Interview with CTO"
      ],
      importantDates: {
        announcementDate: "2026-11-08",
        deadlineDate: "2026-12-05",
        assessmentDate: "2026-12-08",
        interviewDate: "2026-12-12"
      },
      createdAt: "2026-11-08T11:00:00"
    },
    {
      id: "DRIVE_2026_004",
      companyName: "Novus Robotics & Automation",
      companyLogo: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=100&h=100&fit=crop",
      website: "https://novusrobotics.example.com",
      jobTitle: "Robotics Systems Engineer",
      description: "Novus Robotics engineers warehouse mobile manipulators and autonomous mobile robots (AMRs). We look for multi-disciplinary engineers ready to integrate hardware with intelligent firmware.",
      responsibilities: [
        "Develop motion planning algorithms and ROS2 controller nodes.",
        "Sensor fusion integration (LiDAR, IMU, depth cameras).",
        "Conduct hardware-in-the-loop validation tests."
      ],
      requiredSkills: ["ROS / ROS2", "C++ / Python", "Control Theory", "Kinematics", "Microcontroller Integration"],
      location: "Pune, India (On-site)",
      ctc: "₹ 11.0 LPA",
      ctcNumeric: 1100000,
      employmentType: "Full-Time",
      minCgpa: 6.50,
      allowedBranches: [
        "Computer Science & Engineering",
        "Electronics & Communication",
        "Mechanical Engineering"
      ],
      graduationYear: 2026,
      deadline: "2026-12-20T23:59:59",
      status: "Published",
      selectionProcess: [
        "Aptitude & Domain Specific Knowledge Test",
        "Hardware/Software Problem Solving Round",
        "Hands-on Lab Simulation Interview",
        "HR Interview"
      ],
      importantDates: {
        announcementDate: "2026-11-14",
        deadlineDate: "2026-12-20",
        assessmentDate: "2026-12-23",
        interviewDate: "2026-12-27"
      },
      createdAt: "2026-11-14T14:00:00"
    },
    {
      id: "DRIVE_2026_005",
      companyName: "CyberShield Security Solutions",
      companyLogo: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=100&h=100&fit=crop",
      website: "https://cybershield.example.com",
      jobTitle: "Security Analyst & Pen-Tester",
      description: "CyberShield protects national critical digital infrastructure. Join our elite Red Team conducting adversarial simulation, application security audits, and threat intelligence analysis.",
      responsibilities: [
        "Perform web, mobile, and API vulnerability assessments.",
        "Analyze binary files and identify memory corruption bugs.",
        "Author remediation guidance for client engineering teams."
      ],
      requiredSkills: ["Network Protocols", "Web Application Security (OWASP Top 10)", "Linux Internals", "Scripting (Python/Bash)"],
      location: "Noida, India (Hybrid)",
      ctc: "₹ 16.0 LPA",
      ctcNumeric: 1600000,
      employmentType: "Full-Time",
      minCgpa: 7.00,
      allowedBranches: [
        "Computer Science & Engineering",
        "Information Technology"
      ],
      graduationYear: 2026,
      deadline: "2026-12-18T23:59:59",
      status: "Published",
      selectionProcess: [
        "CTF Style Cyber Challenge",
        "Security Scenario & Architecture Interview",
        "Behavioral Assessment"
      ],
      importantDates: {
        announcementDate: "2026-11-15",
        deadlineDate: "2026-12-18",
        assessmentDate: "2026-12-21",
        interviewDate: "2026-12-24"
      },
      createdAt: "2026-11-15T16:00:00"
    },
    {
      id: "DRIVE_2026_006",
      companyName: "EcoMatrix Electric Mobility",
      companyLogo: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=100&h=100&fit=crop",
      website: "https://ecomatrix.example.com",
      jobTitle: "Thermal Systems & EV Powertrain Engineer",
      description: "EcoMatrix designs battery packs and battery thermal management systems (BTMS) for high-performance electric two-wheelers and commercial trucks.",
      responsibilities: [
        "Design computational fluid dynamics (CFD) models for liquid cooling plates.",
        "Select sensors and calibrate thermal runaway safety parameters.",
        "Perform destructive battery test validation in test chambers."
      ],
      requiredSkills: ["Thermal Engineering", "CFD / FEA", "CAD Modeling", "EV Battery Chemistry Basics"],
      location: "Chennai, India (On-site)",
      ctc: "₹ 9.5 LPA",
      ctcNumeric: 950000,
      employmentType: "Full-Time",
      minCgpa: 6.00,
      allowedBranches: [
        "Mechanical Engineering",
        "Electronics & Communication"
      ],
      graduationYear: 2026,
      deadline: "2026-12-28T23:59:59",
      status: "Published",
      selectionProcess: [
        "Technical Domain MCQ Round",
        "Design Challenge & Presentation",
        "Technical Leadership Interview"
      ],
      importantDates: {
        announcementDate: "2026-11-16",
        deadlineDate: "2026-12-28",
        assessmentDate: "2027-01-03",
        interviewDate: "2027-01-07"
      },
      createdAt: "2026-11-16T11:20:00"
    },
    {
      id: "DRIVE_2026_007",
      companyName: "Nexa AI Intelligence Labs",
      companyLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&h=100&fit=crop",
      website: "https://nexaai.example.com",
      jobTitle: "Machine Learning Research Engineer",
      description: "Research division building multilingual speech models and agentic workflows for edge devices. (Draft preview for Coordinator approval).",
      responsibilities: [
        "Train acoustic and language models on low-resource Indic dialects.",
        "Prune and quantize model weights for Android and Raspberry Pi chips."
      ],
      requiredSkills: ["Deep Learning", "PyTorch", "Audio Signal Processing", "C++"],
      location: "Bengaluru, India (Hybrid)",
      ctc: "₹ 21.0 LPA",
      ctcNumeric: 2100000,
      employmentType: "Full-Time",
      minCgpa: 8.00,
      allowedBranches: [
        "Computer Science & Engineering",
        "Information Technology"
      ],
      graduationYear: 2026,
      deadline: "2027-01-15T23:59:59",
      status: "Draft",
      selectionProcess: [
        "Research Publication Review / ML Test",
        "Technical Interview",
        "Leadership Discussion"
      ],
      importantDates: {
        announcementDate: "2026-11-18",
        deadlineDate: "2027-01-15",
        assessmentDate: "2027-01-20",
        interviewDate: "2027-01-25"
      },
      createdAt: "2026-11-18T10:00:00"
    },
    {
      id: "DRIVE_2026_008",
      companyName: "DataPulse Global Analytics",
      companyLogo: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=100&h=100&fit=crop",
      website: "https://datapulse.example.com",
      jobTitle: "Associate Data Analyst",
      description: "Consultancy delivering business intelligence to international retailers. Note: This drive deadline has passed (demonstration of closed drive business rule).",
      responsibilities: [
        "Write complex SQL queries and transform data with dbt.",
        "Build executive dashboards in Tableau and PowerBI."
      ],
      requiredSkills: ["SQL", "Excel", "Data Visualization", "Communication"],
      location: "Gurugram, India (On-site)",
      ctc: "₹ 8.0 LPA",
      ctcNumeric: 800000,
      employmentType: "Full-Time",
      minCgpa: 6.50,
      allowedBranches: [
        "Computer Science & Engineering",
        "Information Technology",
        "Electronics & Communication",
        "Mechanical Engineering"
      ],
      graduationYear: 2026,
      deadline: "2026-11-10T23:59:59", // Expired
      status: "Closed",
      selectionProcess: ["Online Test", "Interview"],
      importantDates: {
        announcementDate: "2026-10-15",
        deadlineDate: "2026-11-10",
        assessmentDate: "2026-11-14",
        interviewDate: "2026-11-18"
      },
      createdAt: "2026-10-15T10:00:00"
    }
  ],

  // Applications with full audit history
  applications: [
    {
      id: "APP_2026_901",
      driveId: "DRIVE_2026_001",
      studentId: "STU_2026_001",
      appliedDate: "2026-11-11T14:30:00",
      currentStatus: "Shortlisted",
      timeline: [
        {
          status: "Applied",
          timestamp: "2026-11-11T14:30:00",
          remarks: "Application submitted online by Aarav Sharma.",
          updatedBy: "Student"
        },
        {
          status: "Under Review",
          timestamp: "2026-11-12T10:15:00",
          remarks: "Verified CGPA (8.75) and branch criteria (CSE). Application forwarded to Apex Recruitment Team.",
          updatedBy: "Dr. Meenakshi Sundaram (Placement Head)"
        },
        {
          status: "Shortlisted",
          timestamp: "2026-11-14T16:00:00",
          remarks: "Shortlisted for Round 1 Online Coding Assessment on Dec 14.",
          updatedBy: "Dr. Meenakshi Sundaram"
        }
      ]
    },
    {
      id: "APP_2026_902",
      driveId: "DRIVE_2026_003",
      studentId: "STU_2026_001",
      appliedDate: "2026-11-13T11:00:00",
      currentStatus: "Assessment",
      timeline: [
        {
          status: "Applied",
          timestamp: "2026-11-13T11:00:00",
          remarks: "Application submitted by student.",
          updatedBy: "Student"
        },
        {
          status: "Under Review",
          timestamp: "2026-11-14T09:30:00",
          remarks: "Meets high CGPA threshold of 8.5+.",
          updatedBy: "Prof. Rajesh Nair"
        },
        {
          status: "Shortlisted",
          timestamp: "2026-11-15T15:20:00",
          remarks: "Selected for Quantum Algorithmic Evaluation Round.",
          updatedBy: "Dr. Meenakshi Sundaram"
        },
        {
          status: "Assessment",
          timestamp: "2026-11-17T11:00:00",
          remarks: "Assessment link dispatched. Deadline to submit: Dec 8, 2026.",
          updatedBy: "Veritas Talent Acquisition"
        }
      ]
    },
    {
      id: "APP_2026_903",
      driveId: "DRIVE_2026_002",
      studentId: "STU_2026_002",
      appliedDate: "2026-11-13T16:45:00",
      currentStatus: "Under Review",
      timeline: [
        {
          status: "Applied",
          timestamp: "2026-11-13T16:45:00",
          remarks: "Application submitted by Priya Patel.",
          updatedBy: "Student"
        },
        {
          status: "Under Review",
          timestamp: "2026-11-15T11:30:00",
          remarks: "Profile under primary screening for IT branch candidates.",
          updatedBy: "Prof. Rajesh Nair"
        }
      ]
    },
    {
      id: "APP_2026_904",
      driveId: "DRIVE_2026_004",
      studentId: "STU_2026_004",
      appliedDate: "2026-11-15T09:20:00",
      currentStatus: "Interviewing",
      timeline: [
        {
          status: "Applied",
          timestamp: "2026-11-15T09:20:00",
          remarks: "Application submitted by Ananya Iyer.",
          updatedBy: "Student"
        },
        {
          status: "Shortlisted",
          timestamp: "2026-11-16T14:10:00",
          remarks: "Exceptional robotics portfolio highlighted.",
          updatedBy: "Dr. Meenakshi Sundaram"
        },
        {
          status: "Interviewing",
          timestamp: "2026-11-17T16:30:00",
          remarks: "Cleared technical screening. Technical simulation interview scheduled.",
          updatedBy: "Novus Robotics Campus Team"
        }
      ]
    }
  ],

  // Bookmarks (Completely separate from Applications)
  bookmarks: [
    {
      studentId: "STU_2026_001",
      driveId: "DRIVE_2026_002",
      savedAt: "2026-11-12T18:00:00"
    },
    {
      studentId: "STU_2026_001",
      driveId: "DRIVE_2026_005",
      savedAt: "2026-11-15T19:30:00"
    }
  ],

  // Calendar Events
  events: [
    {
      id: "EVT_001",
      driveId: "DRIVE_2026_003",
      title: "Veritas Quantum - Application Deadline",
      type: "deadline",
      date: "2026-12-05",
      time: "23:59",
      description: "Final deadline to submit application for Veritas Quantum Computing."
    },
    {
      id: "EVT_002",
      driveId: "DRIVE_2026_003",
      title: "Veritas Quantum - Online Coding Assessment",
      type: "assessment",
      date: "2026-12-08",
      time: "10:00 - 12:00",
      description: "Platform test link will be activated for shortlisted CSE candidates."
    },
    {
      id: "EVT_003",
      driveId: "DRIVE_2026_001",
      title: "Apex FinTech - Application Deadline",
      type: "deadline",
      date: "2026-12-10",
      time: "23:59",
      description: "Applications close for Associate Software Engineer role."
    },
    {
      id: "EVT_004",
      driveId: "DRIVE_2026_001",
      title: "Apex FinTech - Online Aptitude & Coding Round",
      type: "assessment",
      date: "2026-12-14",
      time: "15:00 - 17:00",
      description: "Proctored assessment covering Algorithmic C++ / Java and Core CS."
    },
    {
      id: "EVT_005",
      driveId: "DRIVE_2026_002",
      title: "CloudScale Networks - Application Deadline",
      type: "deadline",
      date: "2026-12-15",
      time: "23:59",
      description: "Deadline to apply for Cloud Infrastructure Engineer."
    },
    {
      id: "EVT_006",
      driveId: "DRIVE_2026_001",
      title: "Apex FinTech - Technical Interviews (Round 1 & 2)",
      type: "interview",
      date: "2026-12-18",
      time: "09:30 - 18:00",
      description: "1-on-1 virtual interview slots for candidates clearing assessment."
    },
    {
      id: "EVT_007",
      driveId: "DRIVE_2026_005",
      title: "CyberShield - Application Deadline",
      type: "deadline",
      date: "2026-12-18",
      time: "23:59",
      description: "Applications close for Security Analyst & Pen-Tester role."
    },
    {
      id: "EVT_008",
      driveId: "DRIVE_2026_004",
      title: "Novus Robotics - Application Deadline",
      type: "deadline",
      date: "2026-12-20",
      time: "23:59",
      description: "Final deadline for Robotics Systems Engineer applications."
    }
  ],

  // Notifications
  notifications: [
    {
      id: "NOTIF_001",
      userId: "STU_2026_001",
      title: "Application Shortlisted!",
      message: "Congratulations! Your application for Apex Financial Technologies was moved to 'Shortlisted'.",
      type: "status_update",
      timestamp: "2026-11-14T16:00:00",
      read: false,
      relatedDriveId: "DRIVE_2026_001"
    },
    {
      id: "NOTIF_002",
      userId: "STU_2026_001",
      title: "Assessment Round Scheduled",
      message: "Veritas Quantum Computing has moved your application to the Assessment stage.",
      type: "interview",
      timestamp: "2026-11-17T11:00:00",
      read: false,
      relatedDriveId: "DRIVE_2026_003"
    },
    {
      id: "NOTIF_003",
      userId: "STU_2026_001",
      title: "New Drive Announced: CyberShield",
      message: "CyberShield Security Solutions has announced 15 openings for ₹16.0 LPA. Check your eligibility.",
      type: "new_drive",
      timestamp: "2026-11-15T16:05:00",
      read: true,
      relatedDriveId: "DRIVE_2026_005"
    },
    {
      id: "NOTIF_004",
      userId: "STU_2026_001",
      title: "Upcoming Deadline Alert",
      message: "Veritas Quantum Computing application deadline is approaching on Dec 05, 2026.",
      type: "deadline",
      timestamp: "2026-11-18T09:00:00",
      read: false,
      relatedDriveId: "DRIVE_2026_003"
    }
  ]
};
