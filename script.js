const STORAGE_KEY = "office-cbt-state-v1";
const SCORES_KEY = "office-cbt-scores-v1";
const STUDENT_SESSIONS_KEY = "office-cbt-sessions-v1";
const ADMIN_AUTH_KEY = "office-cbt-admin-auth-v1";
const STUDENT_AUTH_KEY = "office-cbt-student-auth-v1";
const FIREBASE_CONFIG_KEY = "office-cbt-firebase-config-v1";
const FIREBASE_COLLECTION = "cbtExams";
const FIREBASE_SCORES_COLLECTION = "cbtScores";
const FIREBASE_DOC = "office-exam";
const FIREBASE_SESSIONS_DOC = "student-sessions";
const ACTIVE_SESSION_TIMEOUT_MS = 120000;
const SESSION_HEARTBEAT_MS = 25000;
const ADMIN_PASSWORD = "office123";

// Paste your Firebase web app config here if you want a code fallback.
const defaultFirebaseConfig = {
  apiKey: "AIzaSyAT26t957y5IsPIWhDYPJq0BqFLRZsyqEk",
  authDomain: "dict-33c4d.firebaseapp.com",
  projectId: "dict-33c4d",
  storageBucket: "dict-33c4d.firebasestorage.app",
  messagingSenderId: "1007854757672",
  appId: "1:1007854757672:web:31c47e9981dd8e1853921d",
  measurementId: "G-FR4VR6SHYC"
};

let firebaseConfig = loadFirebaseConfig();
let firebaseSdkPromise = null;
let examLockActive = false;
let examFullscreenSeen = false;
let escWarningArmed = false;
let escWarningTimer = null;

const defaultOfficeQuestions = [
  { topic: "Word", question: "What is Microsoft Word mainly used for?", options: ["Spreadsheets", "Word processing", "Presentations", "Email"], correctIndex: 1 },
  { topic: "Word", question: "Which shortcut saves a document?", options: ["Ctrl + P", "Ctrl + S", "Ctrl + V", "Ctrl + X"], correctIndex: 1 },
  { topic: "Word", question: "What is the common file extension for a Word document?", options: [".pptx", ".xlsx", ".docx", ".accdb"], correctIndex: 2 },
  { topic: "Word", question: "Which shortcut prints a document?", options: ["Ctrl + N", "Ctrl + O", "Ctrl + P", "Ctrl + R"], correctIndex: 2 },
  { topic: "Word", question: "Which tab is commonly used to change font settings?", options: ["Insert", "Home", "View", "Review"], correctIndex: 1 },
  { topic: "Word", question: "Which key creates a new line while typing?", options: ["Tab", "Enter", "Shift", "Esc"], correctIndex: 1 },
  { topic: "Word", question: "Which feature checks spelling and grammar?", options: ["AutoFill", "Spelling & Grammar", "Sort", "Merge"], correctIndex: 1 },
  { topic: "Word", question: "How do you insert a table in Word?", options: ["Insert > Table", "View > Table", "Home > Table", "File > Table"], correctIndex: 0 },
  { topic: "Word", question: "Which alignment makes text flush on both left and right margins?", options: ["Center", "Right", "Justify", "Left"], correctIndex: 2 },
  { topic: "Word", question: "What is the shortcut for bold text?", options: ["Ctrl + I", "Ctrl + B", "Ctrl + U", "Ctrl + L"], correctIndex: 1 },

  { topic: "Excel", question: "Microsoft Excel is mainly used for?", options: ["Word processing", "Spreadsheet work", "Email management", "Drawing"], correctIndex: 1 },
  { topic: "Excel", question: "A workbook is made up of?", options: ["Slides", "Sheets", "Folders", "Paragraphs"], correctIndex: 1 },
  { topic: "Excel", question: "The intersection of a row and column is called a?", options: ["Cell", "Chart", "Sheet", "Range"], correctIndex: 0 },
  { topic: "Excel", question: "Every Excel formula starts with which symbol?", options: ["+", "=", "#", "@"], correctIndex: 1 },
  { topic: "Excel", question: "Column labels in Excel are usually?", options: ["Numbers", "Letters", "Symbols", "Colors"], correctIndex: 1 },
  { topic: "Excel", question: "What does SUM() do?", options: ["Finds the maximum", "Adds numbers", "Formats cells", "Inserts an image"], correctIndex: 1 },
  { topic: "Excel", question: "Which is an absolute reference example?", options: ["A1", "$A$1", "1A", "A$1$"], correctIndex: 1 },
  { topic: "Excel", question: "Which function finds the average of numbers?", options: ["AVG()", "MEAN()", "AVERAGE()", "MID()"], correctIndex: 2 },
  { topic: "Excel", question: "Which chart is best for showing parts of a whole?", options: ["Pie chart", "Line chart", "Scatter chart", "Radar chart"], correctIndex: 0 },
  { topic: "Excel", question: "What feature arranges data in order?", options: ["Sort", "Merge", "Protect", "Freeze"], correctIndex: 0 },

  { topic: "PowerPoint", question: "Microsoft PowerPoint is used for?", options: ["Emails", "Presentations", "Spreadsheets", "Databases"], correctIndex: 1 },
  { topic: "PowerPoint", question: "What do we call the pages in PowerPoint?", options: ["Sheets", "Slides", "Rows", "Cells"], correctIndex: 1 },
  { topic: "PowerPoint", question: "Which key starts Slide Show mode?", options: ["F2", "F4", "F5", "F12"], correctIndex: 2 },
  { topic: "PowerPoint", question: "What is the box used for writing text on a slide?", options: ["Text box", "Cell", "Pane", "Row"], correctIndex: 0 },
  { topic: "PowerPoint", question: "What is the effect between one slide and the next called?", options: ["Transition", "Formula", "Filter", "Border"], correctIndex: 0 },
  { topic: "PowerPoint", question: "Which command adds a new slide?", options: ["Insert > New Slide", "Home > Close", "View > Slide Sorter", "File > Export"], correctIndex: 0 },

  { topic: "Outlook", question: "Microsoft Outlook is mainly used for?", options: ["Email management", "Drawing", "Typing code", "Calculating"], correctIndex: 0 },
  { topic: "Outlook", question: "Where are incoming emails stored?", options: ["Drafts", "Inbox", "Sent", "Archive"], correctIndex: 1 },
  { topic: "Outlook", question: "The folder for deleted emails is?", options: ["Trash", "Deleted Items", "Junk", "Notes"], correctIndex: 1 },
  { topic: "Outlook", question: "To attach a file, you usually click?", options: ["Attach File", "Spell Check", "Reply All", "Calendar"], correctIndex: 0 },
  { topic: "Outlook", question: "BCC means?", options: ["Blind Carbon Copy", "Basic Copy", "Busy Contact Card", "Blank Code"], correctIndex: 0 },
  { topic: "Outlook", question: "Where are scheduled meetings stored?", options: ["Contacts", "Calendar", "Tasks", "Drafts"], correctIndex: 1 },
  { topic: "Outlook", question: "To reply to everyone, you click?", options: ["Reply", "Reply All", "Forward", "Send Later"], correctIndex: 1 },
  { topic: "Outlook", question: "What is used for an automatic reply when away?", options: ["Signature", "Out of Office", "Rules", "Draft"], correctIndex: 1 },
  { topic: "Outlook", question: "Contacts in Outlook stores?", options: ["Emails", "Meeting notes", "People information", "Deleted files"], correctIndex: 2 },

  { topic: "Windows and Shortcuts", question: "Which command is used to rename a file?", options: ["Rename", "Replace", "Attach", "Paste"], correctIndex: 0 },
  { topic: "Windows and Shortcuts", question: "Which shortcut copies selected text?", options: ["Ctrl + X", "Ctrl + C", "Ctrl + V", "Ctrl + Z"], correctIndex: 1 },
  { topic: "Windows and Shortcuts", question: "Which shortcut pastes copied text?", options: ["Ctrl + P", "Ctrl + S", "Ctrl + V", "Ctrl + B"], correctIndex: 2 },
  { topic: "Windows and Shortcuts", question: "Which shortcut cuts selected text?", options: ["Ctrl + X", "Ctrl + Y", "Ctrl + K", "Ctrl + U"], correctIndex: 0 },
  { topic: "Windows and Shortcuts", question: "Which shortcut undoes the last action?", options: ["Ctrl + Y", "Ctrl + Z", "Ctrl + A", "Ctrl + F"], correctIndex: 1 }
];

const defaultPythonQuestions = [
  { topic: "Python Basics", question: "What symbol is used to write a single-line comment in Python?", options: ["//", "#", "/*", "--"], correctIndex: 1 },
  { topic: "Python Basics", question: "Which function displays output to the screen in Python?", options: ["echo()", "console.log()", "print()", "show()"], correctIndex: 2 },
  { topic: "Python Basics", question: "What is the standard file extension for a Python source file?", options: [".pt", ".pyt", ".py", ".python"], correctIndex: 2 },
  { topic: "Python Basics", question: "Which function reads text input from the user?", options: ["scan()", "read()", "input()", "get()"], correctIndex: 2 },
  { topic: "Python Basics", question: "How does Python define a block of code inside an if or for statement?", options: ["Curly braces {}", "Indentation", "Square brackets []", "Parentheses ()"], correctIndex: 1 },
  { topic: "Python Basics", question: "Which of the following is a valid Python variable name?", options: ["2score", "my-score", "my_score", "class"], correctIndex: 2 },
  { topic: "Python Basics", question: "What is the result of 10 // 3 in Python?", options: ["3.33", "3", "1", "30"], correctIndex: 1 },
  { topic: "Python Basics", question: "What does the ** operator do in Python?", options: ["Floor division", "Modulus", "Exponentiation (power)", "Bitwise XOR"], correctIndex: 2 },

  { topic: "Data Types & Strings", question: "Which function returns the data type of a variable in Python?", options: ["typeof()", "type()", "datatype()", "kind()"], correctIndex: 1 },
  { topic: "Data Types & Strings", question: "What is the data type of 3.14 in Python?", options: ["int", "float", "str", "bool"], correctIndex: 1 },
  { topic: "Data Types & Strings", question: "Which function converts the string \"25\" into an integer?", options: ["str(\"25\")", "float(\"25\")", "int(\"25\")", "num(\"25\")"], correctIndex: 2 },
  { topic: "Data Types & Strings", question: "What are the two boolean values in Python?", options: ["true and false", "TRUE and FALSE", "True and False", "1 and 0 only"], correctIndex: 2 },
  { topic: "Data Types & Strings", question: "What does len(\"Python\") return?", options: ["5", "6", "7", "Error"], correctIndex: 1 },
  { topic: "Data Types & Strings", question: "What does \"hello\".upper() return?", options: ["\"Hello\"", "\"hello\"", "\"HELLO\"", "\"hELLO\""], correctIndex: 2 },
  { topic: "Data Types & Strings", question: "Given s = \"Python\", what is s[0]?", options: ["\"y\"", "\"P\"", "\"n\"", "\"Py\""], correctIndex: 1 },
  { topic: "Data Types & Strings", question: "Which prefix creates an f-string for formatting variables inside a string?", options: ["s\"...\"", "f\"...\"", "p\"...\"", "v\"...\""], correctIndex: 1 },

  { topic: "Control Flow", question: "Which operator checks if two values are equal in Python?", options: ["=", "==", "!=", "==="], correctIndex: 1 },
  { topic: "Control Flow", question: "Which keyword starts an alternative condition after an if statement?", options: ["elseif", "else if", "elif", "when"], correctIndex: 2 },
  { topic: "Control Flow", question: "Which logical operator returns True only if both conditions are true?", options: ["or", "not", "and", "xor"], correctIndex: 2 },
  { topic: "Control Flow", question: "Which loop repeats a block of code as long as a condition stays true?", options: ["for", "while", "repeat", "switch"], correctIndex: 1 },
  { topic: "Control Flow", question: "What does range(5) generate?", options: ["1, 2, 3, 4, 5", "0, 1, 2, 3, 4", "0, 1, 2, 3, 4, 5", "1, 2, 3, 4"], correctIndex: 1 },
  { topic: "Control Flow", question: "Which keyword immediately stops and exits a loop?", options: ["continue", "stop", "break", "pass"], correctIndex: 2 },
  { topic: "Control Flow", question: "Which keyword skips the rest of the current iteration and moves to the next one?", options: ["break", "skip", "continue", "return"], correctIndex: 2 },
  { topic: "Control Flow", question: "What does the pass statement do in Python?", options: ["Exits the program", "Does nothing (null placeholder)", "Skips a loop", "Raises an error"], correctIndex: 1 },

  { topic: "Data Structures", question: "Which brackets are used to create a Python list?", options: ["()", "{}", "[]", "<>"], correctIndex: 2 },
  { topic: "Data Structures", question: "Which list method adds a single item to the end of a list?", options: ["add()", "append()", "push()", "insert_end()"], correctIndex: 1 },
  { topic: "Data Structures", question: "How is a tuple different from a list in Python?", options: ["Tuples are immutable (cannot be changed)", "Tuples only hold numbers", "Tuples cannot be indexed", "Tuples use curly braces"], correctIndex: 0 },
  { topic: "Data Structures", question: "Which data structure stores key-value pairs in Python?", options: ["List", "Tuple", "Dictionary", "Set"], correctIndex: 2 },
  { topic: "Data Structures", question: "Given d = {\"a\": 1, \"b\": 2}, how do you access the value 1?", options: ["d[0]", "d(\"a\")", "d[\"a\"]", "d.value(\"a\")"], correctIndex: 2 },
  { topic: "Data Structures", question: "Which property is true of a Python set?", options: ["It allows duplicate items", "It stores unique items without duplicates", "It is always sorted alphabetically", "It requires string keys"], correctIndex: 1 },
  { topic: "Data Structures", question: "What does [10, 20, 30][-1] evaluate to?", options: ["10", "20", "30", "IndexError"], correctIndex: 2 },
  { topic: "Data Structures", question: "Which keyword checks if \"apple\" exists in a list named fruits?", options: ["has", "in", "contains", "exists"], correctIndex: 1 },

  { topic: "Functions & Exceptions", question: "Which keyword is used to define a function in Python?", options: ["function", "func", "def", "define"], correctIndex: 2 },
  { topic: "Functions & Exceptions", question: "Which keyword sends a value back from a function to its caller?", options: ["send", "yield_back", "return", "output"], correctIndex: 2 },
  { topic: "Functions & Exceptions", question: "What does a function return by default if it has no return statement?", options: ["0", "False", "None", "\"\""], correctIndex: 2 },
  { topic: "Functions & Exceptions", question: "Which keyword loads an external or standard library module like math?", options: ["include", "require", "import", "using"], correctIndex: 2 },
  { topic: "Functions & Exceptions", question: "Which block catches and handles runtime errors in Python?", options: ["try / catch", "try / except", "check / error", "handle / fail"], correctIndex: 1 },
  { topic: "Functions & Exceptions", question: "Which keyword creates an anonymous single-expression function in Python?", options: ["anon", "lambda", "inline", "arrow"], correctIndex: 1 },
  { topic: "Functions & Exceptions", question: "Which function opens a file in Python?", options: ["file()", "readfile()", "open()", "load()"], correctIndex: 2 },
  { topic: "Functions & Exceptions", question: "What is the keyword with commonly used for when working with files?", options: ["Automatic file closing via context manager", "Encrypting the file", "Deleting the file after reading", "Compressing file contents"], correctIndex: 0 }
];

const defaultState = {
  activeExamId: "office-exam",
  studentUsers: [
    { username: "student1", displayName: "Student One", password: "1234", active: true, approved: true }
  ],
  exams: [
    {
      id: "office-exam",
      title: "Microsoft Office CBT Exam",
      description: "Word, Excel, PowerPoint, Outlook, and Windows shortcuts.",
      questions: defaultOfficeQuestions
    },
    {
      id: "python-exam",
      title: "Python Programming CBT Exam",
      description: "Python basics, data types, control flow, data structures, and functions.",
      questions: defaultPythonQuestions
    }
  ]
};

function readLocalState() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeLocalState(value) {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Ignore storage limits or file-origin restrictions.
  }
}

function readLocalScores() {
  try {
    return localStorage.getItem(SCORES_KEY);
  } catch {
    return null;
  }
}

function writeLocalScores(value) {
  try {
    localStorage.setItem(SCORES_KEY, value);
  } catch {
    // Ignore storage limits or file-origin restrictions.
  }
}

function readLocalFirebaseConfig() {
  try {
    return localStorage.getItem(FIREBASE_CONFIG_KEY);
  } catch {
    return null;
  }
}

function writeLocalFirebaseConfig(value) {
  try {
    localStorage.setItem(FIREBASE_CONFIG_KEY, value);
  } catch {
    // Ignore storage limits or file-origin restrictions.
  }
}

function clearLocalFirebaseConfig() {
  try {
    localStorage.removeItem(FIREBASE_CONFIG_KEY);
  } catch {
    // Ignore storage limits or file-origin restrictions.
  }
}

function loadFirebaseConfig() {
  const raw = readLocalFirebaseConfig();
  if (!raw) {
    return { ...defaultFirebaseConfig };
  }

  try {
    const parsed = JSON.parse(raw);
    return {
      ...defaultFirebaseConfig,
      ...parsed
    };
  } catch {
    return { ...defaultFirebaseConfig };
  }
}

function loadScores() {
  const raw = readLocalScores();
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readLocalStudentSessions() {
  try {
    return localStorage.getItem(STUDENT_SESSIONS_KEY);
  } catch {
    return null;
  }
}

function writeLocalStudentSessions(value) {
  try {
    localStorage.setItem(STUDENT_SESSIONS_KEY, value);
  } catch {
    // Ignore storage limits or file-origin restrictions.
  }
}

function loadStudentSessions() {
  const raw = readLocalStudentSessions();
  if (!raw) {
    return {};
  }

  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function toSessionKey(username) {
  return String(username || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_");
}

function isSessionOnline(session) {
  if (!session || typeof session !== "object" || session.status === "offline") {
    return false;
  }

  const age = Date.now() - Number(session.updatedAt || 0);
  return age >= 0 && age < ACTIVE_SESSION_TIMEOUT_MS;
}

function getLiveSessionForUser(username) {
  const key = toSessionKey(username);
  const byKey = studentSessions[key];
  if (byKey && byKey.username === username && isSessionOnline(byKey)) {
    return byKey;
  }

  return Object.values(studentSessions).find(
    (item) => item && item.username === username && isSessionOnline(item)
  ) || null;
}

function getOnlineSessions() {
  return Object.values(studentSessions)
    .filter((item) => isSessionOnline(item))
    .sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0));
}

function readStudentSession() {
  try {
    const raw = sessionStorage.getItem(STUDENT_AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function writeStudentSession(value) {
  try {
    if (value) {
      sessionStorage.setItem(STUDENT_AUTH_KEY, JSON.stringify(value));
    } else {
      sessionStorage.removeItem(STUDENT_AUTH_KEY);
    }
  } catch {
    // Ignore session storage limits.
  }
}

const appState = loadState();
const pageMode = document.body?.dataset?.page || "student";
const isStudentPage = pageMode === "student";
const isAdminPage = pageMode.startsWith("admin");
const isAdminDashboardPage = pageMode === "admin";
const isAdminQuestionsPage = pageMode === "admin-questions";
const isAdminStudentsPage = pageMode === "admin-students";
const isAdminScoresPage = pageMode === "admin-scores";
const isAdminSettingsPage = pageMode === "admin-settings";
let currentIndex = 0;
let answers = [];
let editingIndex = null;
let editingStudentIndex = null;
let selectedAdminExamId = appState.activeExamId || appState.exams[0]?.id || "office-exam";
let selectedStudentExamId = null;
let studentExamActive = false;
let studentFilter = "all";
let studentHeartbeatTimer = null;
let adminRefreshTimer = null;
let realtimeListenersStarted = false;
let firebaseReady = false;
let db = null;
let scoreAttempts = loadScores();
let studentSessions = loadStudentSessions();
let currentStudent = readStudentSession();

const examTitleLabel = document.getElementById("examTitleLabel");
const storagePill = document.getElementById("storagePill");
const questionCountPill = document.getElementById("questionCountPill");
const bankCountPill = document.getElementById("bankCountPill");
const studentGate = document.getElementById("studentGate");
const studentApp = document.getElementById("studentApp");
const examSelectView = document.getElementById("examSelectView");
const examSelectList = document.getElementById("examSelectList");
const adminGate = document.getElementById("adminGate");
const adminApp = document.getElementById("adminApp");
const examView = document.getElementById("examView");
const resultView = document.getElementById("resultView");
const adminView = document.getElementById("adminView");
const questionCounter = document.getElementById("questionCounter");
const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");
const questionTopic = document.getElementById("questionTopic");
const questionText = document.getElementById("questionText");
const optionsWrap = document.getElementById("options");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const clearBtn = document.getElementById("clearBtn");
const submitBtn = document.getElementById("submitBtn");
const backToExamBtn = document.getElementById("backToExamBtn");
const scoreValue = document.getElementById("scoreValue");
const percentValue = document.getElementById("percentValue");
const remarkValue = document.getElementById("remarkValue");
const reviewText = document.getElementById("reviewText");
const reviewList = document.getElementById("reviewList");
const submitModal = document.getElementById("submitModal");
const cancelSubmitBtn = document.getElementById("cancelSubmitBtn");
const confirmSubmitBtn = document.getElementById("confirmSubmitBtn");
const escWarningModal = document.getElementById("escWarningModal");
const escWarningCancelBtn = document.getElementById("escWarningCancelBtn");
const examTitleInput = document.getElementById("examTitleInput");
const topicInput = document.getElementById("topicInput");
const questionInput = document.getElementById("questionInput");
const optionAInput = document.getElementById("optionAInput");
const optionBInput = document.getElementById("optionBInput");
const optionCInput = document.getElementById("optionCInput");
const optionDInput = document.getElementById("optionDInput");
const correctInput = document.getElementById("correctInput");
const saveQuestionBtn = document.getElementById("saveQuestionBtn");
const resetFormBtn = document.getElementById("resetFormBtn");
const restoreDefaultsBtn = document.getElementById("restoreDefaultsBtn");
const saveAllBtn = document.getElementById("saveAllBtn");
const adminQuestionList = document.getElementById("adminQuestionList");
const studentLoginUsernameInput = document.getElementById("studentLoginUsernameInput");
const studentLoginPasswordInput = document.getElementById("studentLoginPasswordInput");
const studentLoginBtn = document.getElementById("studentLoginBtn");
const studentLoginErrorText = document.getElementById("studentLoginErrorText");
const studentLogoutBtn = document.getElementById("studentLogoutBtn");
const studentSessionLabel = document.getElementById("studentSessionLabel");
const formHeading = document.getElementById("formHeading");
const adminPasswordInput = document.getElementById("adminPasswordInput");
const adminLoginBtn = document.getElementById("adminLoginBtn");
const adminLogoutBtn = document.getElementById("adminLogoutBtn");
const adminErrorText = document.getElementById("adminErrorText");
const firebaseStatusPill = document.getElementById("firebaseStatusPill");
const firebaseApiKeyInput = document.getElementById("firebaseApiKeyInput");
const firebaseAuthDomainInput = document.getElementById("firebaseAuthDomainInput");
const firebaseProjectIdInput = document.getElementById("firebaseProjectIdInput");
const firebaseStorageBucketInput = document.getElementById("firebaseStorageBucketInput");
const firebaseMessagingSenderIdInput = document.getElementById("firebaseMessagingSenderIdInput");
const firebaseAppIdInput = document.getElementById("firebaseAppIdInput");
const firebaseMeasurementIdInput = document.getElementById("firebaseMeasurementIdInput");
const saveFirebaseBtn = document.getElementById("saveFirebaseBtn");
const loadFirebaseBtn = document.getElementById("loadFirebaseBtn");
const clearFirebaseBtn = document.getElementById("clearFirebaseBtn");
const totalAttemptsValue = document.getElementById("totalAttemptsValue");
const averageScoreValue = document.getElementById("averageScoreValue");
const bestScoreValue = document.getElementById("bestScoreValue");
const onlineStudentsCountValue = document.getElementById("onlineStudentsCountValue");
const activeStudentsCountValue = document.getElementById("activeStudentsCountValue");
const examCountValue = document.getElementById("examCountValue");
const dashboardOnlineStudentsList = document.getElementById("dashboardOnlineStudentsList");
const scoreCountPill = document.getElementById("scoreCountPill");
const scoreExamFilter = document.getElementById("scoreExamFilter");
const scoreTableBody = document.getElementById("scoreTableBody");
const adminExamSelect = document.getElementById("adminExamSelect");
const newExamBtn = document.getElementById("newExamBtn");
const deleteExamBtn = document.getElementById("deleteExamBtn");
const studentUserUsernameInput = document.getElementById("studentUserUsernameInput");
const studentUserDisplayNameInput = document.getElementById("studentUserDisplayNameInput");
const studentUserPasswordInput = document.getElementById("studentUserPasswordInput");
const studentUserActiveInput = document.getElementById("studentUserActiveInput");
const saveStudentUserBtn = document.getElementById("saveStudentUserBtn");
const resetStudentUserBtn = document.getElementById("resetStudentUserBtn");
const studentFormHeading = document.getElementById("studentFormHeading");
const studentUserList = document.getElementById("studentUserList");
const studentUserCountPill = document.getElementById("studentUserCountPill");
const studentOnlineCountPill = document.getElementById("studentOnlineCountPill");
const studentFilterGroup = document.getElementById("studentFilterGroup");

function cloneQuestions(questions) {
  return Array.isArray(questions)
    ? questions.map((item) => ({
        topic: item.topic,
        question: item.question,
        options: [...item.options],
        correctIndex: item.correctIndex
      }))
    : [];
}

function cloneExam(exam) {
  return {
    id: exam.id,
    title: exam.title,
    description: exam.description || "",
    questions: cloneQuestions(exam.questions)
  };
}

function cloneState(state) {
  const exams = Array.isArray(state.exams) && state.exams.length
    ? state.exams.map(cloneExam)
    : defaultState.exams.map(cloneExam);

  return {
    activeExamId: state.activeExamId || exams[0].id,
    studentUsers: Array.isArray(state.studentUsers)
      ? state.studentUsers.map((item) => ({
          username: item.username,
          displayName: item.displayName,
          password: item.password,
          active: item.active !== false,
          approved: true
        }))
      : [],
    exams
  };
}

function loadState() {
  const raw = readLocalState();
  if (!raw) {
    return cloneState(defaultState);
  }

  try {
    const parsed = JSON.parse(raw);
    return normalizeState(parsed);
  } catch {
    return cloneState(defaultState);
  }
}

function normalizeExam(exam, fallbackId = "") {
  if (!exam || typeof exam !== "object") {
    return null;
  }

  const title = typeof exam.title === "string" && exam.title.trim()
    ? exam.title.trim()
    : "Untitled CBT Exam";
  const id = typeof exam.id === "string" && exam.id.trim()
    ? exam.id.trim()
    : (fallbackId || `exam-${Date.now()}`);
  const description = typeof exam.description === "string" ? exam.description.trim() : "";
  const questions = Array.isArray(exam.questions)
    ? exam.questions.map(normalizeQuestion).filter(Boolean)
    : [];

  return { id, title, description, questions };
}

function normalizeState(candidate) {
  const source = candidate && typeof candidate === "object" ? candidate : {};
  const normalizedUsers = Array.isArray(source.studentUsers) && source.studentUsers.length
    ? source.studentUsers.map(normalizeStudentUser).filter(Boolean)
    : [];
  const studentUsers = normalizedUsers.length
    ? normalizedUsers
    : cloneState(defaultState).studentUsers;

  let exams = [];
  if (Array.isArray(source.exams) && source.exams.length) {
    exams = source.exams.map((item, idx) => normalizeExam(item, `exam-${idx + 1}`)).filter(Boolean);
  } else {
    // Migrate legacy single-exam shape to multi-exam while adding the Python exam bank.
    const legacyTitle = typeof source.examTitle === "string" && source.examTitle.trim()
      ? source.examTitle.trim()
      : defaultState.exams[0].title;
    const legacyQuestions = Array.isArray(source.questions) && source.questions.length
      ? source.questions.map(normalizeQuestion).filter(Boolean)
      : [];
    exams = [
      {
        id: "office-exam",
        title: legacyTitle,
        description: defaultState.exams[0].description,
        questions: legacyQuestions.length ? legacyQuestions : cloneQuestions(defaultOfficeQuestions)
      },
      cloneExam(defaultState.exams[1])
    ];
  }

  if (!exams.length) {
    exams = defaultState.exams.map(cloneExam);
  }

  const activeExamId = exams.some((exam) => exam.id === source.activeExamId)
    ? source.activeExamId
    : exams[0].id;

  return { activeExamId, exams, studentUsers };
}

function getExamById(examId) {
  return appState.exams.find((exam) => exam.id === examId) || null;
}

function getSelectedAdminExam() {
  const match = getExamById(selectedAdminExamId) || getExamById(appState.activeExamId) || appState.exams[0];
  if (match) {
    selectedAdminExamId = match.id;
  }
  return match || null;
}

function getSelectedStudentExam() {
  return selectedStudentExamId ? getExamById(selectedStudentExamId) : null;
}

function normalizeStudentUser(user) {
  if (!user || typeof user !== "object") {
    return null;
  }

  const username = String(user.username || "").trim();
  const displayName = String(user.displayName || username || "").trim();
  const password = String(user.password || "").trim();

  if (!username || !password) {
    return null;
  }

  return {
    username,
    displayName: displayName || username,
    password,
    active: user.active !== false,
    approved: true
  };
}

function normalizeQuestion(question) {
  if (!question || typeof question !== "object") {
    return null;
  }

  const topic = typeof question.topic === "string" && question.topic.trim() ? question.topic.trim() : "Office";
  const text = typeof question.question === "string" && question.question.trim() ? question.question.trim() : "";
  const options = Array.isArray(question.options) ? question.options.slice(0, 4).map((item) => String(item ?? "").trim()) : [];
  while (options.length < 4) {
    options.push("");
  }

  const correctIndex = Number.isInteger(question.correctIndex) ? question.correctIndex : 0;

  if (!text || options.some((option) => !option)) {
    return null;
  }

  return {
    topic,
    question: text,
    options,
    correctIndex: Math.min(Math.max(correctIndex, 0), 3)
  };
}

function saveState() {
  writeLocalState(JSON.stringify(appState));
  syncToFirebase().catch(() => {});
}

function hasFirebaseConfig() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
}

function initFirebase() {
  if (!hasFirebaseConfig()) {
    updateFirebaseStatus(readLocalFirebaseConfig() ? "Saved" : "Local Storage", false);
    return;
  }

  if (!window.firebase) {
    updateFirebaseStatus("Loading Firebase", false);
    return loadFirebaseSdk()
      .then(() => initFirebase())
      .catch(() => {
        updateFirebaseStatus("Local Storage", false);
      });
  }

  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }

  db = firebase.firestore();
  firebaseReady = true;
  updateFirebaseStatus("Firebase", true);
}

function loadFirebaseSdk() {
  if (window.firebase) {
    return Promise.resolve();
  }

  if (firebaseSdkPromise) {
    return firebaseSdkPromise;
  }

  firebaseSdkPromise = new Promise((resolve, reject) => {
    const appScript = document.createElement("script");
    appScript.src = "https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js";
    appScript.onload = () => {
      const firestoreScript = document.createElement("script");
      firestoreScript.src = "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore-compat.js";
      firestoreScript.onload = () => resolve();
      firestoreScript.onerror = () => reject(new Error("Failed to load Firebase Firestore"));
      document.head.appendChild(firestoreScript);
    };
    appScript.onerror = () => reject(new Error("Failed to load Firebase App"));
    document.head.appendChild(appScript);
  });

  return firebaseSdkPromise;
}

async function syncToFirebase() {
  if (!firebaseReady || !db) {
    return false;
  }

  const primaryExam = getSelectedAdminExam() || appState.exams[0];
  await db.collection(FIREBASE_COLLECTION).doc(FIREBASE_DOC).set({
    activeExamId: appState.activeExamId,
    examTitle: primaryExam ? primaryExam.title : defaultState.exams[0].title,
    exams: appState.exams,
    studentUsers: appState.studentUsers,
    questions: primaryExam ? primaryExam.questions : [],
    updatedAt: Date.now()
  }, { merge: true });
  return true;
}

async function publishStudentSession(statusOverride = null, studentOverride = null) {
  const student = studentOverride || getCurrentStudent();
  if (!student || !student.username) {
    return;
  }

  const activeExam = getSelectedStudentExam();
  const status = statusOverride || (studentExamActive && activeExam ? "in_exam" : "online");
  const key = toSessionKey(student.username);
  const record = {
    username: student.username,
    displayName: student.displayName || student.username,
    status,
    examId: status === "offline" ? "" : (activeExam ? activeExam.id : ""),
    examTitle: status === "offline" ? "" : (activeExam ? activeExam.title : ""),
    currentQuestion: status === "in_exam" && activeExam ? currentIndex + 1 : 0,
    totalQuestions: status === "in_exam" && activeExam ? activeExam.questions.length : 0,
    updatedAt: Date.now()
  };

  studentSessions[key] = record;
  writeLocalStudentSessions(JSON.stringify(studentSessions));

  if (firebaseReady && db) {
    try {
      await db.collection(FIREBASE_COLLECTION).doc(FIREBASE_SESSIONS_DOC).set({
        sessions: {
          [key]: record
        }
      }, { merge: true });
    } catch {
      // Local session state remains saved.
    }
  }
}

async function loadSessionsFromFirebase() {
  if (!firebaseReady || !db) {
    return;
  }

  try {
    const snap = await db.collection(FIREBASE_COLLECTION).doc(FIREBASE_SESSIONS_DOC).get();
    if (snap.exists) {
      const data = snap.data() || {};
      if (data.sessions && typeof data.sessions === "object") {
        studentSessions = { ...studentSessions, ...data.sessions };
        writeLocalStudentSessions(JSON.stringify(studentSessions));
      }
    }
  } catch {
    // Keep local session cache if Firestore fails.
  }
}

function stopStudentHeartbeat() {
  if (studentHeartbeatTimer) {
    clearInterval(studentHeartbeatTimer);
    studentHeartbeatTimer = null;
  }
}

function startStudentHeartbeat() {
  stopStudentHeartbeat();
  if (!isStudentPage || !isStudentAuthenticated()) {
    return;
  }

  studentHeartbeatTimer = setInterval(() => {
    if (!isStudentAuthenticated()) {
      stopStudentHeartbeat();
      return;
    }
    publishStudentSession().catch(() => {});
  }, SESSION_HEARTBEAT_MS);
}

function applyRemoteAppState(data) {
  if (!data || typeof data !== "object") {
    return;
  }

  const normalized = normalizeState(data);
  appState.studentUsers = normalized.studentUsers;

  // Avoid disrupting a student mid-exam if questions are updated remotely.
  if (!isStudentPage || !studentExamActive) {
    appState.exams = normalized.exams;
    appState.activeExamId = normalized.activeExamId;
    if (!getExamById(selectedAdminExamId)) {
      selectedAdminExamId = appState.activeExamId;
    }
  }

  writeLocalState(JSON.stringify(appState));
}

function startRealtimeListeners() {
  if (!firebaseReady || !db || realtimeListenersStarted) {
    return;
  }

  realtimeListenersStarted = true;

  db.collection(FIREBASE_COLLECTION).doc(FIREBASE_DOC).onSnapshot((snap) => {
    if (!snap.exists) {
      return;
    }
    applyRemoteAppState(snap.data() || {});
    updateTopLabels();
    if (isStudentPage && isStudentAuthenticated() && !studentExamActive) {
      renderExamSelectList();
    }
    if (isAdminPage && getIsAdminUnlocked()) {
      renderCurrentAdminPage();
    }
  }, () => {});

  if (isAdminPage) {
    db.collection(FIREBASE_COLLECTION).doc(FIREBASE_SESSIONS_DOC).onSnapshot((snap) => {
      if (!snap.exists) {
        return;
      }
      const data = snap.data() || {};
      if (data.sessions && typeof data.sessions === "object") {
        studentSessions = data.sessions;
        writeLocalStudentSessions(JSON.stringify(studentSessions));
        if (getIsAdminUnlocked()) {
          renderAdminDashboardStats();
          renderStudentUserList();
        }
      }
    }, () => {});

    db.collection(FIREBASE_SCORES_COLLECTION).onSnapshot((snap) => {
      const remoteScores = [];
      snap.forEach((doc) => {
        const data = doc.data();
        if (data && typeof data === "object") {
          remoteScores.push({
            id: doc.id,
            examId: typeof data.examId === "string" ? data.examId : "",
            examTitle: typeof data.examTitle === "string" ? data.examTitle : defaultState.exams[0].title,
            studentUsername: typeof data.studentUsername === "string" ? data.studentUsername : "",
            studentName: typeof data.studentName === "string" ? data.studentName : "",
            score: Number(data.score) || 0,
            total: Number(data.total) || 0,
            percent: Number(data.percent) || 0,
            remark: typeof data.remark === "string" ? data.remark : "Keep practicing",
            submittedAt: Number(data.submittedAt) || Date.now()
          });
        }
      });
      if (remoteScores.length) {
        scoreAttempts = mergeScoreAttempts(scoreAttempts, remoteScores);
        persistScoreAttempts(false);
        if (getIsAdminUnlocked()) {
          renderScoreExamFilter();
          renderScoreDashboard();
        }
      }
    }, () => {});
  }
}

async function syncScoreToFirebase(scoreRecord) {
  if (!firebaseReady || !db) {
    return;
  }

  await db.collection(FIREBASE_SCORES_COLLECTION).doc(scoreRecord.id).set(scoreRecord, { merge: true });
}

async function loadScoresFromFirebase() {
  if (!firebaseReady || !db) {
    return;
  }

  try {
    const snap = await db.collection(FIREBASE_SCORES_COLLECTION).get();
    const remoteScores = [];
    snap.forEach((doc) => {
      const data = doc.data();
      if (data && typeof data === "object") {
        remoteScores.push({
          id: doc.id,
          examId: typeof data.examId === "string" ? data.examId : "",
          examTitle: typeof data.examTitle === "string" ? data.examTitle : defaultState.exams[0].title,
          studentUsername: typeof data.studentUsername === "string" ? data.studentUsername : "",
          studentName: typeof data.studentName === "string" ? data.studentName : "",
          score: Number(data.score) || 0,
          total: Number(data.total) || 0,
          percent: Number(data.percent) || 0,
          remark: typeof data.remark === "string" ? data.remark : "Keep practicing",
          submittedAt: Number(data.submittedAt) || Date.now()
        });
      }
    });

    if (remoteScores.length) {
      const merged = mergeScoreAttempts(scoreAttempts, remoteScores);
      scoreAttempts = merged;
      persistScoreAttempts(false);
    }
  } catch {
    // Local score storage remains available.
  }
}

async function syncAllScoresToFirebase() {
  if (!firebaseReady || !db) {
    return;
  }

  await Promise.all(scoreAttempts.map((record) => syncScoreToFirebase(record).catch(() => {})));
}

async function ensureFirebaseReady() {
  if (firebaseReady && db) {
    return true;
  }

  if (!hasFirebaseConfig()) {
    return false;
  }

  try {
    await Promise.resolve(initFirebase());
  } catch {
    return false;
  }

  return firebaseReady && db;
}

async function syncAppStateToFirebase(reason = "app state") {
  const ready = await ensureFirebaseReady();
  if (!ready) {
    updateFirebaseStatus("Local Storage", false);
    return false;
  }

  try {
    await syncToFirebase();
    updateFirebaseStatus("Firebase", true);
    return true;
  } catch (error) {
    console.error(`Firebase sync failed for ${reason}:`, error);
    updateFirebaseStatus("Sync failed", false);
    return false;
  }
}

function mergeScoreAttempts(localScores, remoteScores) {
  const byId = new Map();
  [...localScores, ...remoteScores].forEach((item) => {
    if (item && item.id) {
      byId.set(item.id, item);
    }
  });
  return Array.from(byId.values()).sort((a, b) => b.submittedAt - a.submittedAt);
}

function persistScoreAttempts(syncRemote = true, latestRecord = null) {
  writeLocalScores(JSON.stringify(scoreAttempts));
  if (syncRemote && latestRecord) {
    syncScoreToFirebase(latestRecord).catch(() => {});
  }
}

async function loadFromFirebase() {
  if (!firebaseReady || !db) {
    return;
  }

  try {
    const snap = await db.collection(FIREBASE_COLLECTION).doc(FIREBASE_DOC).get();
    if (snap.exists) {
      applyRemoteAppState(snap.data() || {});
    }
  } catch {
    // Local data stays active if Firebase is unavailable.
  }
}

function updateTopLabels() {
  const studentExam = isStudentPage ? getSelectedStudentExam() : null;
  const adminExam = isAdminPage ? getSelectedAdminExam() : null;
  const activeExam = studentExam || adminExam || appState.exams[0];

  if (examTitleLabel) {
    if (isStudentPage && isStudentAuthenticated() && !studentExamActive) {
      examTitleLabel.textContent = "D-ICT CBT Portal";
    } else {
      examTitleLabel.textContent = activeExam ? activeExam.title : defaultState.exams[0].title;
    }
  }
  if (questionCountPill) {
    questionCountPill.textContent = `${activeExam ? activeExam.questions.length : 0} Questions`;
  }
  if (bankCountPill) {
    bankCountPill.textContent = `${adminExam ? adminExam.questions.length : 0} Questions`;
  }
}

function getFirebaseFormConfig() {
  return {
    apiKey: firebaseApiKeyInput?.value.trim() || "",
    authDomain: firebaseAuthDomainInput?.value.trim() || "",
    projectId: firebaseProjectIdInput?.value.trim() || "",
    storageBucket: firebaseStorageBucketInput?.value.trim() || "",
    messagingSenderId: firebaseMessagingSenderIdInput?.value.trim() || "",
    appId: firebaseAppIdInput?.value.trim() || "",
    measurementId: firebaseMeasurementIdInput?.value.trim() || ""
  };
}

function getCurrentStudent() {
  if (currentStudent && currentStudent.username) {
    return currentStudent;
  }

  currentStudent = readStudentSession();
  return currentStudent;
}

function setCurrentStudent(user) {
  currentStudent = user;
  writeStudentSession(user);
}

function clearCurrentStudent() {
  currentStudent = null;
  writeStudentSession(null);
}

function isStudentAuthenticated() {
  return Boolean(getCurrentStudent());
}

function isExamSessionActive() {
  return isStudentPage && isStudentAuthenticated() && studentExamActive;
}

function enterExamLockMode() {
  if (!isExamSessionActive() || examLockActive) {
    return;
  }

  examLockActive = true;
  document.body.classList.add("exam-lock-active");

  if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  }
}

function exitExamLockMode() {
  if (!examLockActive) {
    return;
  }

  examLockActive = false;
  examFullscreenSeen = false;
  document.body.classList.remove("exam-lock-active");

  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
}

function enforceExamLock() {
  if (isExamSessionActive()) {
    enterExamLockMode();
  } else {
    exitExamLockMode();
  }
}

function showStudentGate() {
  studentExamActive = false;
  selectedStudentExamId = null;
  if (studentGate) studentGate.classList.remove("hidden");
  if (studentApp) studentApp.classList.add("hidden");
  if (examSelectView) examSelectView.classList.add("hidden");
  if (examView) examView.classList.add("hidden");
  if (resultView) resultView.classList.add("hidden");
  if (studentLogoutBtn) studentLogoutBtn.classList.add("hidden");
  updateTopLabels();
  exitExamLockMode();
}

function renderExamSelectList() {
  if (!isStudentPage || !examSelectList) {
    return;
  }

  examSelectList.innerHTML = "";
  if (!appState.exams.length) {
    const empty = document.createElement("div");
    empty.className = "panel";
    empty.textContent = "No exams are available yet. Ask your teacher to add one.";
    examSelectList.appendChild(empty);
    return;
  }

  appState.exams.forEach((exam) => {
    const card = document.createElement("article");
    card.className = "panel exam-card";

    const top = document.createElement("div");
    const topics = Array.from(new Set(exam.questions.map((q) => q.topic))).slice(0, 4);
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = topics.length ? topics.join(" • ") : "CBT Exam";

    const title = document.createElement("h3");
    title.textContent = exam.title;

    const desc = document.createElement("p");
    desc.className = "muted compact-muted";
    desc.textContent = exam.description || "Answer all questions and submit for scoring.";

    top.append(eyebrow, title, desc);

    const footer = document.createElement("div");
    footer.className = "list-header";

    const countPill = document.createElement("span");
    countPill.className = "pill pill-soft";
    countPill.textContent = `${exam.questions.length} Questions`;

    const startBtn = document.createElement("button");
    startBtn.type = "button";
    startBtn.className = "btn primary";
    startBtn.textContent = "Start Exam";
    startBtn.disabled = exam.questions.length === 0;
    startBtn.addEventListener("click", () => startStudentExam(exam.id));

    footer.append(countPill, startBtn);
    card.append(top, footer);
    examSelectList.appendChild(card);
  });
}

function showExamSelectView() {
  studentExamActive = false;
  selectedStudentExamId = null;
  if (studentGate) studentGate.classList.add("hidden");
  if (studentApp) studentApp.classList.remove("hidden");
  if (examSelectView) examSelectView.classList.remove("hidden");
  if (examView) examView.classList.add("hidden");
  if (resultView) resultView.classList.add("hidden");
  if (studentLogoutBtn) studentLogoutBtn.classList.remove("hidden");
  exitExamLockMode();
  updateTopLabels();
  renderExamSelectList();
}

function showStudentApp() {
  if (studentGate) studentGate.classList.add("hidden");
  if (studentApp) studentApp.classList.remove("hidden");
  if (examSelectView) examSelectView.classList.add("hidden");
  if (examView) examView.classList.remove("hidden");
  if (resultView) resultView.classList.add("hidden");
  if (studentLogoutBtn) studentLogoutBtn.classList.remove("hidden");
  updateTopLabels();
  enterExamLockMode();
}

function startStudentExam(examId) {
  if (!isStudentPage || !isStudentAuthenticated()) {
    showStudentGate();
    return;
  }

  const exam = getExamById(examId);
  if (!exam || !exam.questions.length) {
    return;
  }

  selectedStudentExamId = exam.id;
  studentExamActive = true;
  currentIndex = 0;
  answers = Array(exam.questions.length).fill(null);
  showStudentApp();
  renderQuestion();
  enforceExamLock();
}

function updateStudentSessionLabel() {
  if (!studentSessionLabel) {
    return;
  }

  const student = getCurrentStudent();
  studentSessionLabel.textContent = student
    ? `${student.displayName || student.username} (${student.username})`
    : "Not logged in";
}

function unlockStudent() {
  const username = String(studentLoginUsernameInput?.value || "").trim();
  const password = String(studentLoginPasswordInput?.value || "").trim();
  const match = appState.studentUsers.find((user) => user.active !== false && user.username === username && user.password === password);

  if (!match) {
    if (studentLoginErrorText) studentLoginErrorText.classList.remove("hidden");
    if (studentLoginErrorText) studentLoginErrorText.textContent = "Invalid username or password.";
    return;
  }

  match.approved = true;
  selectedStudentExamId = null;
  studentExamActive = false;
  currentIndex = 0;
  answers = [];

  if (studentLoginErrorText) studentLoginErrorText.classList.add("hidden");
  const studentInfo = {
    username: match.username,
    displayName: match.displayName || match.username
  };
  setCurrentStudent(studentInfo);
  updateStudentSessionLabel();
  showExamSelectView();
  publishStudentSession("online", studentInfo).catch(() => {});
  startStudentHeartbeat();
}

function logoutStudent(options = {}) {
  const { showGate = true } = options && typeof options === "object" && "showGate" in options ? options : {};
  const previousStudent = getCurrentStudent();
  stopStudentHeartbeat();
  if (previousStudent) {
    publishStudentSession("offline", previousStudent).catch(() => {});
  }
  studentExamActive = false;
  selectedStudentExamId = null;
  clearCurrentStudent();
  if (studentLoginUsernameInput) studentLoginUsernameInput.value = "";
  if (studentLoginPasswordInput) studentLoginPasswordInput.value = "";
  if (studentLoginErrorText) studentLoginErrorText.classList.add("hidden");
  if (studentLoginErrorText) studentLoginErrorText.textContent = "Invalid username or password.";
  updateStudentSessionLabel();
  if (showGate) {
    showStudentGate();
  } else if (studentLogoutBtn) {
    studentLogoutBtn.classList.add("hidden");
  }
  exitExamLockMode();
}

function populateFirebaseInputs(config = firebaseConfig) {
  if (firebaseApiKeyInput) firebaseApiKeyInput.value = config.apiKey || "";
  if (firebaseAuthDomainInput) firebaseAuthDomainInput.value = config.authDomain || "";
  if (firebaseProjectIdInput) firebaseProjectIdInput.value = config.projectId || "";
  if (firebaseStorageBucketInput) firebaseStorageBucketInput.value = config.storageBucket || "";
  if (firebaseMessagingSenderIdInput) firebaseMessagingSenderIdInput.value = config.messagingSenderId || "";
  if (firebaseAppIdInput) firebaseAppIdInput.value = config.appId || "";
  if (firebaseMeasurementIdInput) firebaseMeasurementIdInput.value = config.measurementId || "";
}

function updateFirebaseStatus(label, ready = false) {
  if (firebaseStatusPill) {
    firebaseStatusPill.textContent = label;
  }
  if (storagePill) {
    storagePill.textContent = ready ? "Firebase" : label;
  }
}

function normalizeFirebaseFormConfig(candidate) {
  return {
    apiKey: candidate.apiKey || "",
    authDomain: candidate.authDomain || "",
    projectId: candidate.projectId || "",
    storageBucket: candidate.storageBucket || "",
    messagingSenderId: candidate.messagingSenderId || "",
    appId: candidate.appId || "",
    measurementId: candidate.measurementId || ""
  };
}

function saveFirebaseSettings() {
  const config = normalizeFirebaseFormConfig(getFirebaseFormConfig());
  if (!config.apiKey || !config.projectId || !config.appId) {
    alert("Please fill API key, Project ID, and App ID.");
    return;
  }

  firebaseConfig = { ...defaultFirebaseConfig, ...config };
  writeLocalFirebaseConfig(JSON.stringify(firebaseConfig));
  updateFirebaseStatus("Saved", false);
  alert("Firebase config saved. Reloading the page so the new settings can connect.");
  window.location.reload();
}

function reloadFirebaseSettings() {
  firebaseConfig = loadFirebaseConfig();
  populateFirebaseInputs(firebaseConfig);
  updateFirebaseStatus(readLocalFirebaseConfig() ? "Saved" : "Not Saved", false);
}

function clearFirebaseSettings() {
  clearLocalFirebaseConfig();
  firebaseConfig = { ...defaultFirebaseConfig };
  populateFirebaseInputs(firebaseConfig);
  updateFirebaseStatus("Cleared", false);
  alert("Saved Firebase config cleared. Reloading the page.");
  window.location.reload();
}

function getIsAdminUnlocked() {
  try {
    return sessionStorage.getItem(ADMIN_AUTH_KEY) === "unlocked";
  } catch {
    return false;
  }
}

function setAdminUnlocked(value) {
  try {
    if (value) {
      sessionStorage.setItem(ADMIN_AUTH_KEY, "unlocked");
    } else {
      sessionStorage.removeItem(ADMIN_AUTH_KEY);
    }
  } catch {
    // Ignore session storage limits.
  }
}

function showAdminGate() {
  if (adminGate) adminGate.classList.remove("hidden");
  if (adminApp) adminApp.classList.add("hidden");
}

function showAdminApp() {
  if (adminGate) adminGate.classList.add("hidden");
  if (adminApp) adminApp.classList.remove("hidden");
}

function unlockAdmin() {
  const entered = String(adminPasswordInput?.value || "");
  if (entered === ADMIN_PASSWORD) {
    setAdminUnlocked(true);
    if (adminErrorText) adminErrorText.classList.add("hidden");
    showAdminApp();
    renderCurrentAdminPage();
    return;
  }

  if (adminErrorText) adminErrorText.classList.remove("hidden");
}

function logoutAdmin() {
  setAdminUnlocked(false);
  if (adminPasswordInput) adminPasswordInput.value = "";
  if (adminErrorText) adminErrorText.classList.add("hidden");
  showAdminGate();
}

function getActiveQuestionsList() {
  const activeExam = isStudentPage ? getSelectedStudentExam() : getSelectedAdminExam();
  return activeExam ? activeExam.questions : [];
}

function syncAnswersLength() {
  const questions = getActiveQuestionsList();
  if (answers.length !== questions.length) {
    const nextAnswers = Array(questions.length).fill(null);
    answers.forEach((value, index) => {
      if (index < nextAnswers.length) {
        nextAnswers[index] = value;
      }
    });
    answers = nextAnswers;
  }

  if (currentIndex >= questions.length) {
    currentIndex = Math.max(0, questions.length - 1);
  }
}

function renderQuestion() {
  if (!isStudentPage) {
    return;
  }
  if (!isStudentAuthenticated()) {
    showStudentGate();
    return;
  }

  const activeExam = getSelectedStudentExam();
  if (!activeExam) {
    showExamSelectView();
    return;
  }

  const questions = activeExam.questions;
  if (!questions.length) {
    questionCounter.textContent = "0 / 0";
    progressText.textContent = "0%";
    progressBar.style.width = "0%";
    questionTopic.textContent = activeExam.title;
    questionText.textContent = "No questions are available yet. Use the admin page to add one.";
    optionsWrap.innerHTML = "";
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    clearBtn.disabled = true;
    submitBtn.disabled = true;
    return;
  }

  syncAnswersLength();
  const currentQuestion = questions[currentIndex];

  questionCounter.textContent = `${currentIndex + 1} / ${questions.length}`;
  progressText.textContent = `${Math.round(((currentIndex + 1) / questions.length) * 100)}%`;
  progressBar.style.width = `${((currentIndex + 1) / questions.length) * 100}%`;
  questionTopic.textContent = currentQuestion.topic;
  questionText.textContent = currentQuestion.question;
  optionsWrap.innerHTML = "";

  currentQuestion.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `option${answers[currentIndex] === index ? " selected" : ""}`;
    button.textContent = `${String.fromCharCode(65 + index)}. ${option}`;
    button.addEventListener("click", () => {
      answers[currentIndex] = index;
      renderQuestion();
    });
    optionsWrap.appendChild(button);
  });

  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = false;
  clearBtn.disabled = answers[currentIndex] === null;
  nextBtn.textContent = currentIndex === questions.length - 1 ? "Finish" : "Next";
  submitBtn.disabled = false;

  publishStudentSession("in_exam").catch(() => {});
}

function goNext() {
  const questions = getActiveQuestionsList();
  if (currentIndex < questions.length - 1) {
    currentIndex += 1;
    renderQuestion();
    return;
  }

  confirmAndFinishExam();
}

function goPrev() {
  if (currentIndex > 0) {
    currentIndex -= 1;
    renderQuestion();
  }
}

function clearAnswer() {
  answers[currentIndex] = null;
  renderQuestion();
}

function confirmAndFinishExam() {
  if (!isStudentAuthenticated()) {
    showStudentGate();
    return;
  }
  openSubmitModal();
}

function openSubmitModal() {
  if (!submitModal) {
    finishExam();
    return;
  }

  submitModal.classList.remove("hidden");
  document.body.classList.add("modal-open");
  cancelSubmitBtn?.focus();
}

function closeSubmitModal() {
  if (submitModal) {
    submitModal.classList.add("hidden");
  }
  document.body.classList.remove("modal-open");
}

function confirmSubmitExam() {
  closeSubmitModal();
  finishExam();
}

function openEscWarningModal() {
  if (!escWarningModal) {
    return;
  }

  escWarningModal.classList.remove("hidden");
  document.body.classList.add("modal-open");
}

function closeEscWarningModal() {
  if (escWarningModal) {
    escWarningModal.classList.add("hidden");
  }
  if (escWarningTimer) {
    clearTimeout(escWarningTimer);
    escWarningTimer = null;
  }
  escWarningArmed = false;
  document.body.classList.remove("modal-open");
}

function armEscWarning() {
  escWarningArmed = true;
  openEscWarningModal();

  if (escWarningTimer) {
    clearTimeout(escWarningTimer);
  }

  escWarningTimer = setTimeout(() => {
    escWarningArmed = false;
    closeEscWarningModal();
  }, 5000);
}

function handleEscKeyDuringExam() {
  if (!isExamSessionActive()) {
    return false;
  }

  if (!escWarningArmed) {
    armEscWarning();
    return true;
  }

  closeEscWarningModal();
  return true;
}

function handleExamLeaveAttempt() {
  if (!isExamSessionActive()) {
    return;
  }

  closeSubmitModal();
  if (studentSessionLabel) {
    studentSessionLabel.textContent = "Tab switch detected";
  }
  finishExam();
}

function shouldBlockExamShortcut(event) {
  if (!isExamSessionActive()) {
    return false;
  }

  if (submitModal && !submitModal.classList.contains("hidden") && event.key === "Escape") {
    return false;
  }

  if (event.key === "Escape") {
    return handleEscKeyDuringExam();
  }

  const key = String(event.key || "").toLowerCase();
  const ctrlOrMeta = event.ctrlKey || event.metaKey;

  if (event.key === "F12" || event.key === "PrintScreen") {
    return true;
  }

  if (ctrlOrMeta && ["r", "w", "s", "p", "u", "l"].includes(key)) {
    return true;
  }

  if (ctrlOrMeta && event.shiftKey && ["i", "j", "c"].includes(key)) {
    return true;
  }

  if (event.altKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
    return true;
  }

  return false;
}

function getRemark(percent) {
  if (percent >= 80) return "Excellent work";
  if (percent >= 60) return "Good effort";
  if (percent >= 40) return "Fair progress";
  return "Keep practicing";
}

function renderScoreExamFilter() {
  if (!isAdminPage || !scoreExamFilter) {
    return;
  }

  const previousValue = scoreExamFilter.value || "all";
  const titles = new Set();
  appState.exams.forEach((exam) => {
    if (exam.title) titles.add(exam.title);
  });
  scoreAttempts.forEach((attempt) => {
    if (attempt.examTitle) titles.add(attempt.examTitle);
  });

  scoreExamFilter.innerHTML = "";
  const allOpt = document.createElement("option");
  allOpt.value = "all";
  allOpt.textContent = "All Exams";
  scoreExamFilter.appendChild(allOpt);

  Array.from(titles).forEach((title) => {
    const opt = document.createElement("option");
    opt.value = title;
    opt.textContent = title;
    scoreExamFilter.appendChild(opt);
  });

  scoreExamFilter.value = Array.from(scoreExamFilter.options).some((opt) => opt.value === previousValue)
    ? previousValue
    : "all";
}

function renderAdminDashboardStats() {
  if (!isAdminPage) {
    return;
  }

  const onlineSessions = getOnlineSessions();
  const enabledCount = appState.studentUsers.filter((user) => user.active !== false).length;

  if (onlineStudentsCountValue) {
    onlineStudentsCountValue.textContent = String(onlineSessions.length);
  }
  if (activeStudentsCountValue) {
    activeStudentsCountValue.textContent = `${enabledCount} / ${appState.studentUsers.length}`;
  }
  if (examCountValue) {
    examCountValue.textContent = String(appState.exams.length);
  }

  if (!dashboardOnlineStudentsList) {
    return;
  }

  dashboardOnlineStudentsList.innerHTML = "";
  if (!onlineSessions.length) {
    const empty = document.createElement("div");
    empty.className = "review-item";
    empty.textContent = "No students are currently online or taking an exam.";
    dashboardOnlineStudentsList.appendChild(empty);
    return;
  }

  onlineSessions.forEach((session) => {
    const row = document.createElement("div");
    row.className = "question-row";

    const head = document.createElement("div");
    head.className = "question-row-head";

    const left = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = `${session.displayName || session.username} (${session.username})`;
    const subtitle = document.createElement("small");
    subtitle.textContent = session.status === "in_exam"
      ? `Taking ${session.examTitle} • Question ${session.currentQuestion} / ${session.totalQuestions}`
      : "Online • Choosing an exam";
    left.append(title, subtitle);

    const badge = document.createElement("span");
    badge.className = `status-badge ${session.status === "in_exam" ? "in-exam" : "online"}`;
    badge.textContent = session.status === "in_exam" ? "In Exam" : "Online";

    head.append(left, badge);
    row.appendChild(head);
    dashboardOnlineStudentsList.appendChild(row);
  });
}

function renderScoreDashboard() {
  if (!isAdminPage) {
    return;
  }

  const selectedFilter = scoreExamFilter?.value || "all";
  const filteredAttempts = selectedFilter === "all"
    ? scoreAttempts
    : scoreAttempts.filter((item) => item.examTitle === selectedFilter);

  const total = filteredAttempts.length;
  const average = total ? Math.round(filteredAttempts.reduce((sum, item) => sum + item.percent, 0) / total) : 0;
  const best = total ? Math.max(...filteredAttempts.map((item) => item.percent)) : 0;

  if (totalAttemptsValue) totalAttemptsValue.textContent = String(total);
  if (averageScoreValue) averageScoreValue.textContent = `${average}%`;
  if (bestScoreValue) bestScoreValue.textContent = `${best}%`;
  if (scoreCountPill) scoreCountPill.textContent = `${total} Attempts`;

  if (!scoreTableBody) {
    return;
  }

  scoreTableBody.innerHTML = "";
  if (!total) {
    const empty = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 6;
    cell.className = "score-empty";
    cell.textContent = "No scores have been saved yet.";
    empty.appendChild(cell);
    scoreTableBody.appendChild(empty);
    return;
  }

  filteredAttempts.forEach((item) => {
    const row = document.createElement("tr");
    const student = document.createElement("td");
    student.textContent = item.studentName || item.studentUsername || "Unknown";
    const exam = document.createElement("td");
    exam.textContent = item.examTitle || defaultState.exams[0].title;
    const date = document.createElement("td");
    date.textContent = new Date(item.submittedAt).toLocaleString();
    const score = document.createElement("td");
    score.textContent = `${item.score} / ${item.total}`;
    const percent = document.createElement("td");
    percent.textContent = `${item.percent}%`;
    const remark = document.createElement("td");
    remark.textContent = item.remark;
    row.append(student, exam, date, score, percent, remark);
    scoreTableBody.appendChild(row);
  });
}

function renderCurrentAdminPage() {
  if (!isAdminPage || !getIsAdminUnlocked()) {
    return;
  }

  updateTopLabels();

  if (isAdminDashboardPage) {
    renderAdminDashboardStats();
    renderScoreDashboard();
    renderStudentUserList();
    return;
  }

  if (isAdminQuestionsPage) {
    renderAdminExamSelector();
    resetForm();
    renderAdminList();
    return;
  }

  if (isAdminStudentsPage) {
    renderStudentUserList();
    return;
  }

  if (isAdminScoresPage) {
    renderScoreExamFilter();
    renderScoreDashboard();
    return;
  }

  if (isAdminSettingsPage) {
    populateFirebaseInputs(firebaseConfig);
    updateFirebaseStatus(readLocalFirebaseConfig() ? "Saved" : "Not Saved", firebaseReady);
  }
}

function renderStudentUserList() {
  if (!isAdminPage) {
    return;
  }

  const onlineSessions = getOnlineSessions();
  if (studentOnlineCountPill) {
    studentOnlineCountPill.textContent = `${onlineSessions.length} Online`;
  }

  if (!studentUserList) {
    return;
  }

  if (studentUserCountPill) {
    studentUserCountPill.textContent = `${appState.studentUsers.length} Students`;
  }

  const filteredUsers = appState.studentUsers
    .map((user, index) => ({
      user,
      index,
      liveSession: getLiveSessionForUser(user.username)
    }))
    .filter(({ user, liveSession }) => {
      if (studentFilter === "online") return Boolean(liveSession);
      if (studentFilter === "active") return user.active !== false;
      if (studentFilter === "inactive") return user.active === false;
      return true;
    });

  studentUserList.innerHTML = "";
  if (!filteredUsers.length) {
    const empty = document.createElement("div");
    empty.className = "review-item";
    empty.textContent = appState.studentUsers.length
      ? "No students match the selected filter."
      : "No student accounts saved yet.";
    studentUserList.appendChild(empty);
    return;
  }

  filteredUsers.forEach(({ user, index, liveSession }) => {
    const row = document.createElement("div");
    row.className = "question-row";

    const head = document.createElement("div");
    head.className = "question-row-head";
    const left = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = `${index + 1}. ${user.displayName || user.username}`;
    const subtitle = document.createElement("small");
    subtitle.textContent = `@${user.username}`;

    const badges = document.createElement("div");
    badges.className = "status-badges";

    const accountBadge = document.createElement("span");
    accountBadge.className = `status-badge ${user.active !== false ? "online" : "disabled"}`;
    accountBadge.textContent = user.active !== false ? "Account Active" : "Disabled";
    badges.appendChild(accountBadge);

    const liveBadge = document.createElement("span");
    if (liveSession) {
      liveBadge.className = `status-badge ${liveSession.status === "in_exam" ? "in-exam" : "online"}`;
      liveBadge.textContent = liveSession.status === "in_exam"
        ? `In ${liveSession.examTitle} (Q ${liveSession.currentQuestion}/${liveSession.totalQuestions})`
        : "Online • Choosing Exam";
    } else {
      liveBadge.className = "status-badge";
      liveBadge.textContent = "Offline";
    }
    badges.appendChild(liveBadge);

    left.append(title, subtitle, badges);
    const pass = document.createElement("small");
    pass.textContent = `Password: ${user.password}`;
    head.append(left, pass);

    const actions = document.createElement("div");
    actions.className = "row-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn secondary";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => fillStudentForm(index));

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "btn secondary";
    toggleBtn.textContent = user.active !== false ? "Disable" : "Enable";
    toggleBtn.addEventListener("click", () => toggleStudentActive(index));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn danger";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteStudentUser(index));

    actions.append(editBtn, toggleBtn, deleteBtn);
    row.append(head, actions);
    studentUserList.appendChild(row);
  });
}

function fillStudentForm(index) {
  if (!isAdminPage) {
    return;
  }

  const user = appState.studentUsers[index];
  if (!user) {
    return;
  }

  editingStudentIndex = index;
  if (studentFormHeading) studentFormHeading.textContent = `Edit Student: ${user.username}`;
  if (studentUserUsernameInput) studentUserUsernameInput.value = user.username;
  if (studentUserDisplayNameInput) studentUserDisplayNameInput.value = user.displayName || "";
  if (studentUserPasswordInput) studentUserPasswordInput.value = user.password || "";
  if (studentUserActiveInput) studentUserActiveInput.checked = user.active !== false;
}

function resetStudentForm() {
  if (!isAdminPage) {
    return;
  }

  editingStudentIndex = null;
  if (studentFormHeading) studentFormHeading.textContent = "Add Student";
  if (studentUserUsernameInput) studentUserUsernameInput.value = "";
  if (studentUserDisplayNameInput) studentUserDisplayNameInput.value = "";
  if (studentUserPasswordInput) studentUserPasswordInput.value = "";
  if (studentUserActiveInput) studentUserActiveInput.checked = true;
}

async function saveStudentUser() {
  if (!isAdminPage) {
    return;
  }

  const previousUser = editingStudentIndex !== null ? appState.studentUsers[editingStudentIndex] : null;
  const existingIndex = appState.studentUsers.findIndex((item) => item.username === (studentUserUsernameInput?.value || "").trim());
  const existingUser = existingIndex !== -1 ? appState.studentUsers[existingIndex] : null;
  const user = normalizeStudentUser({
    username: studentUserUsernameInput?.value || "",
    displayName: studentUserDisplayNameInput?.value || "",
    password: studentUserPasswordInput?.value || "",
    active: studentUserActiveInput?.checked
  });

  if (!user) {
    alert("Please enter a username and password for the student.");
    return;
  }

  if (existingIndex !== -1 && existingIndex !== editingStudentIndex) {
    alert("That username already exists.");
    return;
  }

  const targetIndex = editingStudentIndex !== null ? editingStudentIndex : existingIndex;
  user.approved = true;
  if (targetIndex !== null && targetIndex !== -1) {
    appState.studentUsers[targetIndex] = user;
  } else {
    appState.studentUsers.push(user);
  }

  if (previousUser && getCurrentStudent()?.username === previousUser.username) {
    setCurrentStudent({
      username: user.username,
      displayName: user.displayName || user.username
    });
    updateStudentSessionLabel();
  }

  updateTopLabels();
  saveState();
  await syncAppStateToFirebase("student save");
  renderAdminDashboardStats();
  renderStudentUserList();
  resetStudentForm();
}

async function deleteStudentUser(index) {
  if (!isAdminPage) {
    return;
  }
  const removed = appState.studentUsers[index];
  if (!confirm(`Delete student account ${removed?.username || index + 1}?`)) {
    return;
  }

  appState.studentUsers.splice(index, 1);
  if (getCurrentStudent()?.username === removed?.username) {
    logoutStudent();
  }
  if (editingStudentIndex === index) {
    resetStudentForm();
  }
  updateTopLabels();
  saveState();
  await syncAppStateToFirebase("student delete");
  renderAdminDashboardStats();
  renderStudentUserList();
}

async function toggleStudentActive(index) {
  if (!isAdminPage) {
    return;
  }

  const user = appState.studentUsers[index];
  if (!user) {
    return;
  }

  user.active = user.active === false;
  if (getCurrentStudent()?.username === user.username && user.active === false) {
    logoutStudent();
  }
  saveState();
  await syncAppStateToFirebase("student active toggle");
  renderAdminDashboardStats();
  renderStudentUserList();
}

function finishExam() {
  if (!isStudentPage) {
    return;
  }
  if (!isStudentAuthenticated()) {
    showStudentGate();
    return;
  }

  const activeExam = getSelectedStudentExam() || appState.exams[0];
  const questions = activeExam ? activeExam.questions : [];
  if (!questions.length) {
    showExamSelectView();
    return;
  }

  const score = questions.reduce((total, question, index) => {
    return total + (answers[index] === question.correctIndex ? 1 : 0);
  }, 0);

  const percent = Math.round((score / questions.length) * 100);
  const remark = getRemark(percent);

  const missed = [];
  questions.forEach((question, index) => {
    if (answers[index] !== question.correctIndex) {
      missed.push({
        number: index + 1,
        question: question.question,
        yourAnswer: answers[index] === null ? "No answer" : `${String.fromCharCode(65 + answers[index])}. ${question.options[answers[index]]}`,
        correctAnswer: `${String.fromCharCode(65 + question.correctIndex)}. ${question.options[question.correctIndex]}`
      });
    }
  });

  scoreValue.textContent = `${score} / ${questions.length}`;
  percentValue.textContent = `${percent}%`;
  remarkValue.textContent = remark;
  reviewText.textContent = missed.length
    ? `You missed ${missed.length} question(s). Review the items below and try again.`
    : "Perfect score. Great work.";
  reviewList.innerHTML = "";

  if (missed.length) {
    missed.forEach((item) => {
      const row = document.createElement("div");
      row.className = "review-item";
      const title = document.createElement("strong");
      title.textContent = `Question ${item.number}`;
      const questionLine = document.createElement("div");
      questionLine.textContent = item.question;
      const yourLine = document.createElement("div");
      yourLine.textContent = `Your answer: ${item.yourAnswer}`;
      const correctLine = document.createElement("div");
      correctLine.textContent = `Correct answer: ${item.correctAnswer}`;
      row.append(title, questionLine, yourLine, correctLine);
      reviewList.appendChild(row);
    });
  } else {
    const row = document.createElement("div");
    row.className = "review-item success";
    row.textContent = "No missed questions.";
    reviewList.appendChild(row);
  }

  const scoreRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    examId: activeExam.id,
    examTitle: activeExam.title,
    studentUsername: getCurrentStudent()?.username || "",
    studentName: getCurrentStudent()?.displayName || getCurrentStudent()?.username || "",
    score,
    total: questions.length,
    percent,
    remark,
    submittedAt: Date.now()
  };

  scoreAttempts = [scoreRecord, ...scoreAttempts].sort((a, b) => b.submittedAt - a.submittedAt);
  persistScoreAttempts(true, scoreRecord);

  logoutStudent({ showGate: false });

  if (examSelectView) {
    examSelectView.classList.add("hidden");
  }
  if (examView) {
    examView.classList.add("hidden");
  }
  if (adminView) {
    adminView.classList.add("hidden");
  }
  if (resultView) {
    resultView.classList.remove("hidden");
  }
}

function renderAdminExamSelector() {
  if (!isAdminPage || !adminExamSelect) {
    return;
  }

  const currentExam = getSelectedAdminExam();
  adminExamSelect.innerHTML = "";
  appState.exams.forEach((exam) => {
    const option = document.createElement("option");
    option.value = exam.id;
    option.textContent = `${exam.title} (${exam.questions.length} questions)`;
    adminExamSelect.appendChild(option);
  });

  if (currentExam) {
    adminExamSelect.value = currentExam.id;
  }
  if (deleteExamBtn) {
    deleteExamBtn.disabled = appState.exams.length <= 1;
  }
}

async function createNewExam() {
  if (!isAdminPage) {
    return;
  }

  const enteredTitle = prompt("Enter the new exam title (e.g., Python Advanced CBT Exam):", "");
  const title = String(enteredTitle || "").trim();
  if (!title) {
    return;
  }

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "exam";
  const newExam = {
    id: `${slug}-${Date.now().toString(36)}`,
    title,
    description: "Custom CBT exam.",
    questions: []
  };

  appState.exams.push(newExam);
  selectedAdminExamId = newExam.id;
  appState.activeExamId = newExam.id;
  updateTopLabels();
  renderAdminExamSelector();
  resetForm();
  renderAdminList();
  saveState();
  await syncAppStateToFirebase("create exam");
}

async function deleteSelectedExam() {
  if (!isAdminPage || appState.exams.length <= 1) {
    return;
  }

  const currentExam = getSelectedAdminExam();
  if (!currentExam) {
    return;
  }

  if (!confirm(`Delete "${currentExam.title}" and all ${currentExam.questions.length} of its questions?`)) {
    return;
  }

  appState.exams = appState.exams.filter((exam) => exam.id !== currentExam.id);
  selectedAdminExamId = appState.exams[0]?.id || "";
  appState.activeExamId = selectedAdminExamId;
  updateTopLabels();
  renderAdminExamSelector();
  resetForm();
  renderAdminList();
  saveState();
  await syncAppStateToFirebase("delete exam");
}

function renderAdminList() {
  if (!isAdminPage || !adminQuestionList) {
    return;
  }

  const activeExam = getSelectedAdminExam();
  const questions = activeExam ? activeExam.questions : [];
  syncAnswersLength();
  adminQuestionList.innerHTML = "";

  if (!questions.length) {
    const empty = document.createElement("div");
    empty.className = "review-item";
    empty.textContent = "No questions saved for this exam yet.";
    adminQuestionList.appendChild(empty);
    return;
  }

  questions.forEach((question, index) => {
    const row = document.createElement("div");
    row.className = "question-row";

    const head = document.createElement("div");
    head.className = "question-row-head";
    const left = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = `${index + 1}. ${question.topic}`;
    const subtitle = document.createElement("small");
    subtitle.textContent = question.question;
    left.append(title, subtitle);
    const correct = document.createElement("small");
    correct.textContent = `Correct: ${String.fromCharCode(65 + question.correctIndex)}`;
    head.append(left, correct);

    const actions = document.createElement("div");
    actions.className = "row-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn secondary";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => fillForm(index));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn danger";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteQuestion(index));

    actions.append(editBtn, deleteBtn);
    row.append(head, actions);
    adminQuestionList.appendChild(row);
  });
}

function fillForm(index) {
  if (!isAdminPage) {
    return;
  }
  const activeExam = getSelectedAdminExam();
  const question = activeExam?.questions[index];
  if (!activeExam || !question) {
    return;
  }
  editingIndex = index;
  formHeading.textContent = `Edit Question ${index + 1}`;
  examTitleInput.value = activeExam.title;
  topicInput.value = question.topic;
  questionInput.value = question.question;
  optionAInput.value = question.options[0];
  optionBInput.value = question.options[1];
  optionCInput.value = question.options[2];
  optionDInput.value = question.options[3];
  correctInput.value = String(question.correctIndex);
}

function resetForm() {
  if (!isAdminPage) {
    return;
  }
  const activeExam = getSelectedAdminExam();
  editingIndex = null;
  formHeading.textContent = "Add Question";
  if (examTitleInput) examTitleInput.value = activeExam ? activeExam.title : "";
  if (topicInput) topicInput.value = "";
  if (questionInput) questionInput.value = "";
  if (optionAInput) optionAInput.value = "";
  if (optionBInput) optionBInput.value = "";
  if (optionCInput) optionCInput.value = "";
  if (optionDInput) optionDInput.value = "";
  if (correctInput) correctInput.value = "0";
}

function readFormQuestion() {
  const activeExam = getSelectedAdminExam();
  const defaultTopic = activeExam?.id === "python-exam" ? "Python" : "General";
  const topic = topicInput.value.trim() || defaultTopic;
  const question = questionInput.value.trim();
  const options = [
    optionAInput.value.trim(),
    optionBInput.value.trim(),
    optionCInput.value.trim(),
    optionDInput.value.trim()
  ];
  const correctIndex = Number(correctInput.value);

  if (!question || options.some((option) => !option)) {
    throw new Error("Please fill in the question and all four options.");
  }

  return { topic, question, options, correctIndex };
}

async function saveQuestion() {
  if (!isAdminPage) {
    return;
  }
  try {
    const activeExam = getSelectedAdminExam();
    if (!activeExam) {
      return;
    }

    const examTitle = examTitleInput.value.trim();
    if (!examTitle) {
      alert("Please enter an exam title first.");
      return;
    }

    const question = readFormQuestion();
    activeExam.title = examTitle;

    if (editingIndex === null) {
      activeExam.questions.push(question);
    } else {
      activeExam.questions[editingIndex] = question;
    }

    updateTopLabels();
    renderAdminExamSelector();
    syncAnswersLength();
    saveState();
    await syncAppStateToFirebase("question save");
    renderAdminList();
    resetForm();
  } catch (error) {
    alert(error.message);
  }
}

function deleteQuestion(index) {
  if (!isAdminPage) {
    return;
  }
  const activeExam = getSelectedAdminExam();
  if (!activeExam) {
    return;
  }
  if (!confirm(`Delete question ${index + 1}?`)) {
    return;
  }

  activeExam.questions.splice(index, 1);
  answers.splice(index, 1);

  if (editingIndex === index) {
    resetForm();
  } else if (editingIndex !== null && editingIndex > index) {
    editingIndex -= 1;
  }

  if (currentIndex >= activeExam.questions.length) {
    currentIndex = Math.max(0, activeExam.questions.length - 1);
  }

  updateTopLabels();
  renderAdminExamSelector();
  saveState();
  syncAppStateToFirebase("question delete").catch(() => {});
  renderAdminList();
}

function restoreDefaults() {
  if (!isAdminPage) {
    return;
  }

  const currentExam = getSelectedAdminExam();
  const builtInDefault = defaultState.exams.find((exam) => exam.id === currentExam?.id);

  if (builtInDefault) {
    if (!confirm(`Restore the default ${builtInDefault.questions.length}-question bank for "${builtInDefault.title}"?`)) {
      return;
    }
    currentExam.title = builtInDefault.title;
    currentExam.description = builtInDefault.description;
    currentExam.questions = cloneQuestions(builtInDefault.questions);
  } else {
    if (!confirm("Restore the default Microsoft Office and Python exam banks? This will keep student accounts and add/reset default exams.")) {
      return;
    }
    appState.exams = defaultState.exams.map(cloneExam);
    selectedAdminExamId = appState.exams[0].id;
    appState.activeExamId = selectedAdminExamId;
  }

  currentIndex = 0;
  answers = [];
  editingIndex = null;
  updateTopLabels();
  renderAdminExamSelector();
  resetForm();
  saveState();
  syncAppStateToFirebase("restore defaults").catch(() => {});
  renderAdminList();
  renderStudentUserList();
}

async function bootstrap() {
  firebaseConfig = loadFirebaseConfig();
  updateTopLabels();

  if (isAdminPage) {
    populateFirebaseInputs(firebaseConfig);
    updateFirebaseStatus(readLocalFirebaseConfig() ? "Saved" : "Not Saved", false);
  }
  saveState();

  if (isStudentPage) {
    updateStudentSessionLabel();
    if (isStudentAuthenticated()) {
      showExamSelectView();
      publishStudentSession("online").catch(() => {});
      startStudentHeartbeat();
    } else {
      showStudentGate();
    }
  }

  if (isAdminPage) {
    if (getIsAdminUnlocked()) {
      showAdminApp();
      renderCurrentAdminPage();
    } else {
      showAdminGate();
    }

    if (!adminRefreshTimer) {
      adminRefreshTimer = setInterval(() => {
        if (getIsAdminUnlocked()) {
          renderAdminDashboardStats();
          renderStudentUserList();
        }
      }, 15000);
    }
  }

  Promise.resolve(initFirebase())
    .then(async () => {
      await loadFromFirebase();
      await loadSessionsFromFirebase();
      await loadScoresFromFirebase();
      await syncToFirebase();
      await syncAllScoresToFirebase();
      startRealtimeListeners();
      updateTopLabels();

      if (isStudentPage) {
        updateStudentSessionLabel();
        if (isStudentAuthenticated()) {
          if (studentExamActive) {
            renderQuestion();
          } else {
            showExamSelectView();
          }
          publishStudentSession().catch(() => {});
        }
      }

      if (isAdminPage) {
        updateFirebaseStatus(readLocalFirebaseConfig() ? "Saved" : "Not Saved", firebaseReady);
        renderCurrentAdminPage();
      }
    })
    .catch(() => {
      // Keep the local app working if Firebase is unavailable.
    });
}

if (prevBtn) prevBtn.addEventListener("click", goPrev);
if (nextBtn) nextBtn.addEventListener("click", goNext);
if (clearBtn) clearBtn.addEventListener("click", clearAnswer);
if (submitBtn) submitBtn.addEventListener("click", confirmAndFinishExam);
if (cancelSubmitBtn) cancelSubmitBtn.addEventListener("click", closeSubmitModal);
if (confirmSubmitBtn) confirmSubmitBtn.addEventListener("click", confirmSubmitExam);
if (escWarningCancelBtn) escWarningCancelBtn.addEventListener("click", closeEscWarningModal);
if (submitModal) {
  submitModal.addEventListener("click", (event) => {
    if (event.target === submitModal) {
      closeSubmitModal();
      return;
    }

    const action = event.target.closest("[data-submit-modal-action]")?.dataset.submitModalAction;
    if (action === "cancel") {
      closeSubmitModal();
    }

    if (action === "confirm") {
      confirmSubmitExam();
    }
  });
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && submitModal && !submitModal.classList.contains("hidden")) {
    event.preventDefault();
    event.stopImmediatePropagation();
    closeSubmitModal();
    return;
  }

  if (event.key === "Escape" && escWarningModal && !escWarningModal.classList.contains("hidden")) {
    event.preventDefault();
    event.stopImmediatePropagation();
    closeEscWarningModal();
    return;
  }
});
if (backToExamBtn) backToExamBtn.addEventListener("click", () => {
  if (resultView) resultView.classList.add("hidden");
  if (isStudentAuthenticated()) {
    showExamSelectView();
  } else {
    showStudentGate();
  }
});
if (studentLoginBtn) studentLoginBtn.addEventListener("click", unlockStudent);
if (studentLoginUsernameInput) {
  studentLoginUsernameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      unlockStudent();
    }
  });
}
if (studentLoginPasswordInput) {
  studentLoginPasswordInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      unlockStudent();
    }
  });
}
if (studentLogoutBtn) studentLogoutBtn.addEventListener("click", () => logoutStudent());
if (adminLoginBtn) adminLoginBtn.addEventListener("click", unlockAdmin);
if (adminPasswordInput) {
  adminPasswordInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      unlockAdmin();
    }
  });
}
if (adminLogoutBtn) adminLogoutBtn.addEventListener("click", logoutAdmin);
if (saveFirebaseBtn) saveFirebaseBtn.addEventListener("click", saveFirebaseSettings);
if (loadFirebaseBtn) loadFirebaseBtn.addEventListener("click", reloadFirebaseSettings);
if (clearFirebaseBtn) clearFirebaseBtn.addEventListener("click", clearFirebaseSettings);
if (saveStudentUserBtn) saveStudentUserBtn.addEventListener("click", saveStudentUser);
if (resetStudentUserBtn) resetStudentUserBtn.addEventListener("click", resetStudentForm);
if (studentFilterGroup) {
  studentFilterGroup.addEventListener("click", (event) => {
    const button = event.target.closest("[data-student-filter]");
    if (!button) {
      return;
    }
    studentFilter = button.dataset.studentFilter || "all";
    studentFilterGroup.querySelectorAll("[data-student-filter]").forEach((pill) => {
      pill.classList.toggle("active", pill === button);
    });
    renderStudentUserList();
  });
}
if (scoreExamFilter) {
  scoreExamFilter.addEventListener("change", renderScoreDashboard);
}
if (adminExamSelect) {
  adminExamSelect.addEventListener("change", () => {
    selectedAdminExamId = adminExamSelect.value;
    appState.activeExamId = selectedAdminExamId;
    updateTopLabels();
    resetForm();
    renderAdminList();
    saveState();
  });
}
if (newExamBtn) newExamBtn.addEventListener("click", createNewExam);
if (deleteExamBtn) deleteExamBtn.addEventListener("click", deleteSelectedExam);
if (saveQuestionBtn) saveQuestionBtn.addEventListener("click", saveQuestion);
if (resetFormBtn) resetFormBtn.addEventListener("click", resetForm);
if (restoreDefaultsBtn) restoreDefaultsBtn.addEventListener("click", restoreDefaults);
if (saveAllBtn) {
  saveAllBtn.addEventListener("click", () => {
    const activeExam = getSelectedAdminExam();
    if (activeExam) {
      activeExam.title = examTitleInput?.value.trim() || activeExam.title;
    }
    updateTopLabels();
    renderAdminExamSelector();
    saveState();
    syncAppStateToFirebase("save all").catch(() => {});
    renderAdminList();
    renderScoreDashboard();
    renderStudentUserList();
  });
}

window.addEventListener("storage", (event) => {
  if (event.key === STUDENT_SESSIONS_KEY) {
    studentSessions = loadStudentSessions();
    if (isAdminPage && getIsAdminUnlocked()) {
      renderAdminDashboardStats();
      renderStudentUserList();
    }
    return;
  }

  if (event.key === STORAGE_KEY) {
    const latest = loadState();
    appState.studentUsers = latest.studentUsers;
    if (!isStudentPage || !studentExamActive) {
      appState.exams = latest.exams;
      appState.activeExamId = latest.activeExamId;
    }
    updateTopLabels();
    if (isStudentPage && isStudentAuthenticated() && !studentExamActive) {
      renderExamSelectList();
    }
    if (isAdminPage && getIsAdminUnlocked()) {
      renderCurrentAdminPage();
    }
    return;
  }

  if (event.key === SCORES_KEY) {
    scoreAttempts = loadScores();
    if (isAdminPage && getIsAdminUnlocked()) {
      renderScoreExamFilter();
      renderScoreDashboard();
    }
  }
});

window.addEventListener("pagehide", () => {
  if (isStudentPage && isStudentAuthenticated()) {
    publishStudentSession("offline").catch(() => {});
  }
});

document.addEventListener("contextmenu", (event) => {
  if (isExamSessionActive()) {
    event.preventDefault();
  }
});

["copy", "cut", "paste", "selectstart"].forEach((type) => {
  document.addEventListener(type, (event) => {
    if (isExamSessionActive()) {
      event.preventDefault();
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (submitModal && !submitModal.classList.contains("hidden") && event.key === "Escape") {
    event.preventDefault();
    closeSubmitModal();
    return;
  }

  if (shouldBlockExamShortcut(event)) {
    event.preventDefault();
  }
});

document.addEventListener("visibilitychange", () => {
  if (isExamSessionActive() && examFullscreenSeen && document.hidden) {
    handleExamLeaveAttempt();
  }
});

window.addEventListener("blur", () => {
  if (isExamSessionActive() && examFullscreenSeen) {
    handleExamLeaveAttempt();
  }
});

document.addEventListener("fullscreenchange", () => {
  if (!isExamSessionActive()) {
    return;
  }

  if (document.fullscreenElement) {
    examFullscreenSeen = true;
    return;
  }

  if (examFullscreenSeen) {
    handleExamLeaveAttempt();
  }
});

bootstrap();
