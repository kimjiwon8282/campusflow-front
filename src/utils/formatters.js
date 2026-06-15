export function roleLabel(role) {
  return {
    student: '학생',
    professor: '교수',
    staff: '교직원',
    STUDENT: '학생',
    PROFESSOR: '교수',
    STAFF: '교직원',
  }[role] || role
}

export function sourceLabel(source) {
  return {
    MANUAL: '직접 신청',
    AUTO: '자동 신청',
    manual: '직접 신청',
    auto: '자동 신청',
  }[source] || source
}

export function termLabel(term) {
  return {
    FIRST: '1학기',
    SECOND: '2학기',
    SUMMER: '여름학기',
    WINTER: '겨울학기',
  }[term] || term
}

export function statusLabel(status) {
  return {
    AVAILABLE: '신청 가능',
    ENROLLED: '신청 완료',
    WAITING: '대기 중',
    FULL: '정원 마감',
    PERIOD_CLOSED: '기간 종료',
    GRADE_RESTRICTED: '학년 제한',
    PREREQUISITE_REQUIRED: '선수과목 미이수',
    TIME_CONFLICT: '시간 중복',
    CREDIT_LIMIT: '학점 초과',
    NOT_SELECTED: '자동신청 미선택',
    PENDING: '자동신청 선택',
    DONE: '자동신청 완료',
    OVER_CAPACITY: '정원 초과',
    NEEDS_MANUAL: '본 신청 필요',
  }[status] || status
}

export function badgeClass(status) {
  if (['AVAILABLE', 'ENROLLED', 'DONE', 'AUTO', 'MANUAL'].includes(status)) return 'badge badge-success'
  if (['WAITING', 'PENDING', 'NEEDS_MANUAL', 'PERIOD_CLOSED'].includes(status)) return 'badge badge-warning'
  if (['FULL', 'GRADE_RESTRICTED', 'PREREQUISITE_REQUIRED', 'TIME_CONFLICT', 'CREDIT_LIMIT', 'OVER_CAPACITY'].includes(status)) return 'badge badge-danger'
  return 'badge'
}
