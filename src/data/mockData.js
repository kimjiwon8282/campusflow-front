export const mockUsers = [
  { id: 'stu001', password: '1234', role: 'student', name: '김학생', department: '정보컴퓨터공학부', grade: 3, studentNo: '202012345' },
  { id: 'prof001', password: '1234', role: 'professor', name: '박교수', department: '정보컴퓨터공학부', professorNo: 'P2026001' },
  { id: 'staff001', password: '1234', role: 'staff', name: '최직원', department: '학사지원과', staffNo: 'S2026001' },
]

export const semesterContext = {
  year: 2026,
  term: 'FIRST',
  semesterName: '2026학년도 1학기',
  enrollmentOpen: true,
  enrollmentPeriod: '2026-03-01 09:00 ~ 2026-03-07 18:00',
  wishlistPeriod: '2026-02-01 09:00 ~ 2026-02-05 18:00',
  autoResultAt: '2026-02-07 10:00',
  maxCredit: 18,
}

export const departments = {
  colleges: ['공과대학', '인문대학', '자연과학대학', '교양교육원'],
  majors: ['정보컴퓨터공학부', '전자공학과', '국어국문학과', '교양교육원'],
  categories: ['전공기초', '전공필수', '전공선택', '교양필수', '교양선택', '일반선택'],
}

export const enrollmentSummary = {
  semesterName: '2026학년도 1학기',
  currentCredit: 6,
  maxCredit: 18,
  remainingCredit: 12,
  enrolledCount: 2,
  waitingCount: 1,
}

export const enrolledCourses = [
  {
    enrollmentId: 101,
    courseOfferingId: 2,
    subjectCode: 'CSE2002',
    subjectName: '운영체제',
    professorName: '박교수',
    credit: 3,
    courseTimeText: '화 3~4교시, 목 3~4교시',
    source: 'MANUAL',
  },
  {
    enrollmentId: 102,
    courseOfferingId: 6,
    subjectCode: 'CSE2101',
    subjectName: '웹프로그래밍',
    professorName: '정교수',
    credit: 3,
    courseTimeText: '금 5~6교시',
    source: 'AUTO',
  },
]

export const waitingCourses = [
  {
    enrollmentId: 201,
    courseOfferingId: 3,
    subjectCode: 'CSE3001',
    subjectName: '데이터베이스',
    professorName: '정교수',
    courseTimeText: '수 5~6교시',
    currentEnrollmentCount: 40,
    capacity: 40,
    waitNo: 1,
  },
]

export const manualRequiredCourses = [
  {
    wishCourseId: 301,
    courseOfferingId: 7,
    subjectCode: 'CSE3101',
    subjectName: '컴퓨터네트워크',
    professorName: '박교수',
    credit: 3,
    courseTimeText: '화 4~5교시',
    result: 'TIME_CONFLICT',
    resultMessage: '운영체제와 시간이 겹칩니다.',
    actionAvailable: true,
  },
  {
    wishCourseId: 302,
    courseOfferingId: 8,
    subjectCode: 'CSE4001',
    subjectName: '캡스톤디자인',
    professorName: '박교수',
    credit: 3,
    courseTimeText: '목 7~8교시',
    result: 'NEEDS_MANUAL',
    resultMessage: '자동신청 미선택 과목입니다.',
    actionAvailable: true,
  },
]

export const courseSearchResults = [
  {
    courseOfferingId: 1,
    subjectCode: 'CSE2001',
    subjectName: '자료구조',
    departmentName: '정보컴퓨터공학부',
    professorName: '박교수',
    credit: 3,
    courseTimeText: '월 1~2교시',
    allowedGradeText: '전체',
    prerequisiteText: '-',
    enrolledCount: 28,
    capacity: 40,
    waitingCount: 0,
    status: 'AVAILABLE',
    statusMessage: '신청 가능한 강의입니다.',
  },
  {
    courseOfferingId: 2,
    subjectCode: 'CSE2002',
    subjectName: '운영체제',
    departmentName: '정보컴퓨터공학부',
    professorName: '박교수',
    credit: 3,
    courseTimeText: '화 3~4교시, 목 3~4교시',
    allowedGradeText: '2~4학년',
    prerequisiteText: '자료구조',
    enrolledCount: 32,
    capacity: 40,
    waitingCount: 0,
    status: 'ENROLLED',
    statusMessage: '이미 수강신청한 강의입니다.',
  },
  {
    courseOfferingId: 3,
    subjectCode: 'CSE3001',
    subjectName: '데이터베이스',
    departmentName: '정보컴퓨터공학부',
    professorName: '정교수',
    credit: 3,
    courseTimeText: '수 5~6교시',
    allowedGradeText: '3~4학년',
    prerequisiteText: '자료구조',
    enrolledCount: 40,
    capacity: 40,
    waitingCount: 1,
    status: 'WAITING',
    statusMessage: '대기 중인 강의입니다.',
  },
  {
    courseOfferingId: 4,
    subjectCode: 'ECE2101',
    subjectName: '프로그래밍',
    departmentName: '전자공학과',
    professorName: '서교수',
    credit: 3,
    courseTimeText: '금 1~2교시',
    allowedGradeText: '1~2학년',
    prerequisiteText: '-',
    enrolledCount: 24,
    capacity: 30,
    waitingCount: 0,
    status: 'GRADE_RESTRICTED',
    statusMessage: '대상 학년이 아닙니다.',
  },
  {
    courseOfferingId: 8,
    subjectCode: 'CSE4001',
    subjectName: '캡스톤디자인',
    departmentName: '정보컴퓨터공학부',
    professorName: '박교수',
    credit: 3,
    courseTimeText: '목 7~8교시',
    allowedGradeText: '4학년',
    prerequisiteText: '알고리즘',
    enrolledCount: 40,
    capacity: 40,
    waitingCount: 8,
    status: 'FULL',
    statusMessage: '정원이 마감되어 대기 신청만 가능합니다.',
  },
]

export const catalogCourses = [
  ...courseSearchResults,
  {
    courseOfferingId: 9,
    subjectCode: 'GEN1001',
    subjectName: '창의적 사고와 글쓰기',
    departmentName: '교양교육원',
    professorName: '김교양',
    credit: 2,
    courseTimeText: '수 3~4교시',
    allowedGradeText: '전체',
    prerequisiteText: '-',
    enrolledCount: 48,
    capacity: 60,
    waitingCount: 0,
    status: 'AVAILABLE',
    statusMessage: '신청 가능한 강의입니다.',
    planStatus: 'PUBLISHED',
  },
]

export const wishCandidates = courseSearchResults.map((course, index) => ({
  ...course,
  wished: index % 2 === 0,
  autoApply: index === 0,
  wishCount: [18, 42, 60, 6, 58][index] || 0,
  autoApplyCount: [12, 30, 20, 1, 44][index] || 0,
  result: index === 0 ? 'PENDING' : 'NOT_SELECTED',
}))

export const wishCourses = [
  {
    wishCourseId: 501,
    courseOfferingId: 1,
    subjectCode: 'CSE2001',
    subjectName: '자료구조',
    professorName: '박교수',
    credit: 3,
    courseTimeText: '월 1~2교시',
    capacity: 40,
    wishCount: 18,
    autoApply: true,
    result: 'PENDING',
  },
  {
    wishCourseId: 502,
    courseOfferingId: 7,
    subjectCode: 'CSE3101',
    subjectName: '컴퓨터네트워크',
    professorName: '박교수',
    credit: 3,
    courseTimeText: '화 4~5교시',
    capacity: 35,
    wishCount: 42,
    autoApply: false,
    result: 'TIME_CONFLICT',
  },
]

export const timetableSlots = [
  { day: '화', period: 3, subjectCode: 'CSE2002', subjectName: '운영체제', professorName: '박교수' },
  { day: '화', period: 4, subjectCode: 'CSE2002', subjectName: '운영체제', professorName: '박교수' },
  { day: '목', period: 3, subjectCode: 'CSE2002', subjectName: '운영체제', professorName: '박교수' },
  { day: '목', period: 4, subjectCode: 'CSE2002', subjectName: '운영체제', professorName: '박교수' },
  { day: '금', period: 5, subjectCode: 'CSE2101', subjectName: '웹프로그래밍', professorName: '정교수' },
  { day: '금', period: 6, subjectCode: 'CSE2101', subjectName: '웹프로그래밍', professorName: '정교수' },
]

export const professorCourses = [
  { id: 1, code: 'CSE2001', name: '자료구조', time: '월 1~2교시', capacity: 40, enrolled: 28, waiting: 0, planStatus: 'PUBLISHED' },
  { id: 2, code: 'CSE2002', name: '운영체제', time: '화/목 3~4교시', capacity: 40, enrolled: 32, waiting: 0, planStatus: 'DRAFT' },
  { id: 8, code: 'CSE4001', name: '캡스톤디자인', time: '목 7~8교시', capacity: 40, enrolled: 40, waiting: 8, planStatus: 'PUBLISHED_DRAFT' },
]

export const staffStats = [
  { label: '운영 학기', value: '2026-1' },
  { label: '개설 강의', value: '128' },
  { label: '수강 신청', value: '4,281' },
  { label: '대기 신청', value: '312' },
]

export const increaseRequests = [
  { id: 1, courseCode: 'CSE4001', courseName: '캡스톤디자인', professor: '박교수', current: 40, requested: 48, reason: '졸업 예정자 수요 반영', status: 'PENDING' },
  { id: 2, courseCode: 'CSE3101', courseName: '컴퓨터네트워크', professor: '박교수', current: 35, requested: 40, reason: '전공 필수 수요 증가', status: 'APPROVED' },
]
