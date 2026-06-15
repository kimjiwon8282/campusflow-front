<script setup>
import { computed, reactive, ref } from 'vue'
import AppHeader from '../components/AppHeader.vue'
import SidebarTabs from '../components/SidebarTabs.vue'
import Panel from '../components/Panel.vue'
import StatusBadge from '../components/StatusBadge.vue'
import {
  catalogCourses,
  courseSearchResults,
  departments,
  enrolledCourses,
  enrollmentSummary,
  manualRequiredCourses,
  semesterContext,
  timetableSlots,
  waitingCourses,
  wishCandidates,
  wishCourses,
} from '../data/mockData'
import { useAuth } from '../stores/authStore'
import { sourceLabel, statusLabel } from '../utils/formatters'

const auth = useAuth()
const session = computed(() => ({
  id: auth.user?.loginId || auth.user?.id || auth.user?.memberId || '',
  name: auth.user?.name || '',
  role: auth.user?.role || 'STUDENT',
  department: auth.user?.department || auth.user?.departmentName || '소속 정보 없음',
  grade: auth.user?.grade || auth.user?.gradeLevel || '-',
}))
const activeTab = ref('enrollment')
const message = ref('수강신청 화면을 불러왔습니다.')
const searchedEnrollment = ref(false)
const searchedCatalog = ref(false)
const searchedWish = ref(false)

const tabs = [
  { key: 'enrollment', label: '수강신청' },
  { key: 'catalog', label: '수강 편람' },
  { key: 'wishlist', label: '희망과목 담기' },
  { key: 'timetable', label: '시간표' },
]

const enrollmentForm = reactive({ mode: 'condition', college: 'all', major: 'all', category: 'all', status: 'all', grade: 'all', subjectName: '', professorName: '', departmentName: '' })
const catalogForm = reactive({ mode: 'condition', year: '2026', term: 'FIRST', college: 'all', major: 'all', category: 'all', subjectName: '', professorName: '', departmentName: '' })
const wishForm = reactive({ mode: 'condition', college: 'all', major: 'all', category: 'all', subjectName: '', professorName: '', departmentName: '' })

const enrollmentRows = ref([...courseSearchResults])
const catalogRows = ref([...catalogCourses])
const wishCandidateRows = ref([...wishCandidates])
const myEnrolled = ref([...enrolledCourses])
const myWaiting = ref([...waitingCourses])
const manualRows = ref([...manualRequiredCourses])
const myWishRows = ref([...wishCourses])

const studentMeta = computed(() => `${session.value.department} · ${session.value.grade}학년`)
const remainingCredit = computed(() => Math.max(0, enrollmentSummary.maxCredit - myEnrolled.value.reduce((sum, item) => sum + item.credit, 0)))
const currentCredit = computed(() => myEnrolled.value.reduce((sum, item) => sum + item.credit, 0))
const wishSummary = computed(() => ({
  wishCount: myWishRows.value.length,
  autoApplyCount: myWishRows.value.filter((item) => item.autoApply).length,
  autoDoneCount: myWishRows.value.filter((item) => item.result === 'DONE').length,
  manualNeedCount: myWishRows.value.filter((item) => item.result !== 'DONE').length,
}))

function notify(text) {
  message.value = text
}

function searchEnrollment() {
  searchedEnrollment.value = true
  notify('개설 강의 검색 결과를 조회했습니다.')
}
function resetEnrollment() {
  Object.assign(enrollmentForm, { mode: 'condition', college: 'all', major: 'all', category: 'all', status: 'all', grade: 'all', subjectName: '', professorName: '', departmentName: '' })
  searchedEnrollment.value = false
}
function searchCatalog() {
  searchedCatalog.value = true
  notify('수강 편람 검색 결과를 조회했습니다.')
}
function resetCatalog() {
  Object.assign(catalogForm, { mode: 'condition', year: '2026', term: 'FIRST', college: 'all', major: 'all', category: 'all', subjectName: '', professorName: '', departmentName: '' })
  searchedCatalog.value = false
}
function searchWish() {
  searchedWish.value = true
  notify('희망과목 담기 대상 강의를 조회했습니다.')
}
function resetWish() {
  Object.assign(wishForm, { mode: 'condition', college: 'all', major: 'all', category: 'all', subjectName: '', professorName: '', departmentName: '' })
  searchedWish.value = false
}

function applyCourse(course) {
  if (course.status === 'FULL') {
    myWaiting.value.push({ enrollmentId: Date.now(), courseOfferingId: course.courseOfferingId, subjectCode: course.subjectCode, subjectName: course.subjectName, professorName: course.professorName, courseTimeText: course.courseTimeText, currentEnrollmentCount: course.enrolledCount, capacity: course.capacity, waitNo: myWaiting.value.length + 1 })
    course.status = 'WAITING'
    notify(`${course.subjectName} 대기 신청이 완료되었습니다.`)
    return
  }
  myEnrolled.value.push({ enrollmentId: Date.now(), courseOfferingId: course.courseOfferingId, subjectCode: course.subjectCode, subjectName: course.subjectName, professorName: course.professorName, credit: course.credit, courseTimeText: course.courseTimeText, source: 'MANUAL' })
  course.status = 'ENROLLED'
  notify(`${course.subjectName} 수강신청이 완료되었습니다.`)
}

function cancelEnrollment(enrollmentId, type) {
  if (type === 'enrolled') {
    myEnrolled.value = myEnrolled.value.filter((item) => item.enrollmentId !== enrollmentId)
    notify('수강신청이 취소되었습니다.')
  } else {
    myWaiting.value = myWaiting.value.filter((item) => item.enrollmentId !== enrollmentId).map((item, index) => ({ ...item, waitNo: index + 1 }))
    notify('대기 신청이 취소되었습니다.')
  }
}

function addWish(course) {
  if (myWishRows.value.some((item) => item.courseOfferingId === course.courseOfferingId)) return
  myWishRows.value.push({ ...course, wishCourseId: Date.now(), autoApply: false, result: 'NOT_SELECTED', wishCount: course.wishCount || 1 })
  notify(`${course.subjectName}을 희망과목에 담았습니다.`)
}
function removeWish(wishCourseId) {
  myWishRows.value = myWishRows.value.filter((item) => item.wishCourseId !== wishCourseId)
  notify('희망과목에서 삭제했습니다.')
}
function toggleAutoApply(item) {
  item.autoApply = !item.autoApply
  item.result = item.autoApply ? 'PENDING' : 'NOT_SELECTED'
}
function confirmAutoApply() {
  myWishRows.value.forEach((item, index) => {
    if (item.autoApply && index === 0) item.result = 'DONE'
    else if (item.autoApply) item.result = 'OVER_CAPACITY'
    else item.result = 'NEEDS_MANUAL'
  })
  notify('자동신청 결과를 화면에 반영했습니다. 실제 반영 API는 이후 연결 예정입니다.')
}

function actionLabel(status) {
  if (status === 'FULL') return '대기 신청'
  if (status === 'AVAILABLE') return '수강신청'
  return '신청 불가'
}
function actionDisabled(status) {
  return !['AVAILABLE', 'FULL'].includes(status)
}
function planLabel(status) {
  return { PUBLISHED: '게시 완료', DRAFT: '작성 중', PUBLISHED_DRAFT: '게시 후 수정 중' }[status] || '미작성'
}
function cellFor(day, period) {
  return timetableSlots.find((slot) => slot.day === day && slot.period === period)
}
</script>

<template>
  <AppHeader :user="session" breadcrumb="홈 > 학생 > 수강 관리" />

  <div class="app-layout layout-inner">
    <SidebarTabs title="수강 관리" :tabs="tabs" v-model:active-tab="activeTab" />

    <main class="content-area">
      <div class="content-header">
        <h2>수강 관리</h2>
        <p>개설 강의, 수강신청, 희망과목, 시간표를 확인합니다.</p>
      </div>
      <div class="student-message">{{ message }}</div>

      <section v-if="activeTab === 'enrollment'" class="tab-panel active">
        <Panel title="수강 신청 안내" :subtitle="`${semesterContext.semesterName} · 진행 중`">
          <ul class="notice-list">
            <li><strong>수강신청 기간</strong><span>{{ semesterContext.enrollmentPeriod }}</span></li>
            <li><strong>신청 가능 상태</strong><span>수강신청 진행 중</span></li>
            <li><strong>최대 신청 학점</strong><span>{{ semesterContext.maxCredit }}학점</span></li>
            <li><strong>정원 마감 강의</strong><span>대기 신청으로 접수됩니다.</span></li>
          </ul>
        </Panel>

        <section class="student-summary">
          <div class="student-profile"><strong>{{ session.name }} ({{ session.id }})</strong><span>{{ studentMeta }}</span></div>
          <dl class="summary-strip">
            <div><dt>현재 학기</dt><dd>{{ semesterContext.semesterName }}</dd></div>
            <div><dt>진행 상태</dt><dd>수강신청 진행 중</dd></div>
            <div><dt>신청 기간</dt><dd>{{ semesterContext.enrollmentPeriod }}</dd></div>
            <div><dt>신청 학점</dt><dd>{{ currentCredit }}/{{ semesterContext.maxCredit }}학점</dd></div>
            <div><dt>수강</dt><dd>{{ myEnrolled.length }}과목</dd></div>
            <div><dt>대기</dt><dd>{{ myWaiting.length }}과목</dd></div>
          </dl>
        </section>

        <div class="credit-summary">
          <dl>
            <div><dt>현재 신청 학점</dt><dd><b>{{ currentCredit }}</b>학점</dd></div>
            <div><dt>최대 신청 학점</dt><dd><b>{{ semesterContext.maxCredit }}</b>학점</dd></div>
            <div><dt>남은 신청 가능 학점</dt><dd><b>{{ remainingCredit }}</b>학점</dd></div>
            <div><dt>신청 강의 수</dt><dd><b>{{ myEnrolled.length }}</b>과목</dd></div>
          </dl>
        </div>

        <Panel title="현재 수강 강의 목록">
          <div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>번호</th><th>강의 코드</th><th>강의명</th><th>담당 교수</th><th>학점</th><th>강의 시간</th><th>신청 구분</th><th>관리</th></tr></thead>
              <tbody>
                <tr v-for="(course, index) in myEnrolled" :key="course.enrollmentId">
                  <td>{{ index + 1 }}</td><td>{{ course.subjectCode }}</td><td class="text-left">{{ course.subjectName }}</td><td>{{ course.professorName }}</td><td>{{ course.credit }}</td><td>{{ course.courseTimeText }}</td>
                  <td><StatusBadge :status="course.source" :label="sourceLabel(course.source)" /></td>
                  <td><button class="btn btn-sm btn-danger" @click="cancelEnrollment(course.enrollmentId, 'enrolled')">수강취소</button></td>
                </tr>
                <tr v-if="!myEnrolled.length"><td colspan="8">현재 수강 중인 강의가 없습니다.</td></tr>
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="현재 대기 강의 목록" :subtitle="`대기 ${myWaiting.length}과목`">
          <div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>번호</th><th>강의 코드</th><th>강의명</th><th>담당 교수</th><th>강의 시간</th><th>현재 인원</th><th>대기 순번</th><th>관리</th></tr></thead>
              <tbody>
                <tr v-for="(course, index) in myWaiting" :key="course.enrollmentId">
                  <td>{{ index + 1 }}</td><td>{{ course.subjectCode }}</td><td class="text-left">{{ course.subjectName }}</td><td>{{ course.professorName }}</td><td>{{ course.courseTimeText }}</td><td>{{ course.currentEnrollmentCount }} / {{ course.capacity }}</td><td>{{ course.waitNo }}</td>
                  <td><button class="btn btn-sm btn-danger" @click="cancelEnrollment(course.enrollmentId, 'waiting')">대기취소</button></td>
                </tr>
                <tr v-if="!myWaiting.length"><td colspan="8">현재 대기 중인 강의가 없습니다.</td></tr>
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="본 수강신청 필요 과목" subtitle="자동 신청되지 않은 과목">
          <div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>번호</th><th>강의 코드</th><th>강의명</th><th>담당 교수</th><th>학점</th><th>강의 시간</th><th>처리 결과</th><th>관리</th></tr></thead>
              <tbody>
                <tr v-for="(course, index) in manualRows" :key="course.wishCourseId">
                  <td>{{ index + 1 }}</td><td>{{ course.subjectCode }}</td><td class="text-left">{{ course.subjectName }}</td><td>{{ course.professorName }}</td><td>{{ course.credit }}</td><td>{{ course.courseTimeText }}</td><td><StatusBadge :status="course.result" /></td><td><button class="btn btn-sm btn-primary">수강신청</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="검색 조건" subtitle="현재 학기 고정">
          <div class="search-mode-row">
            <label><input v-model="enrollmentForm.mode" type="radio" value="condition" /> 조건 선택</label>
            <label><input v-model="enrollmentForm.mode" type="radio" value="direct" /> 교과목명 직접 입력</label>
          </div>
          <div v-if="enrollmentForm.mode === 'condition'" class="search-grid extended">
            <label>단과대<select v-model="enrollmentForm.college"><option value="all">전체</option><option v-for="item in departments.colleges" :key="item">{{ item }}</option></select></label>
            <label>전공<select v-model="enrollmentForm.major"><option value="all">전체</option><option v-for="item in departments.majors" :key="item">{{ item }}</option></select></label>
            <label>과목 구분<select v-model="enrollmentForm.category"><option value="all">전체</option><option v-for="item in departments.categories" :key="item">{{ item }}</option></select></label>
            <label>신청 상태<select v-model="enrollmentForm.status"><option value="all">전체</option><option>신청 가능</option><option>정원 마감</option><option>신청 완료</option><option>대기 중</option></select></label>
            <label>대상 학년<select v-model="enrollmentForm.grade"><option value="all">전체</option><option>1학년</option><option>2학년</option><option>3학년</option><option>4학년</option></select></label>
            <div class="search-actions"><button class="btn btn-primary" @click="searchEnrollment">조회</button><button class="btn btn-ghost" @click="resetEnrollment">초기화</button></div>
          </div>
          <div v-else class="search-grid direct">
            <label>교과목명<input v-model="enrollmentForm.subjectName" type="text" /></label>
            <label>교수명<input v-model="enrollmentForm.professorName" type="text" /></label>
            <label>학과<input v-model="enrollmentForm.departmentName" type="text" /></label>
            <div class="search-actions"><button class="btn btn-primary" @click="searchEnrollment">조회</button><button class="btn btn-ghost" @click="resetEnrollment">초기화</button></div>
          </div>
        </Panel>

        <Panel title="개설 강의" :subtitle="`${searchedEnrollment ? enrollmentRows.length : 0}건 · ${studentMeta}`">
          <div class="table-scroll">
            <table class="data-table wide-table">
              <thead><tr><th>번호</th><th>강의 코드</th><th>강의명</th><th>개설 학과</th><th>담당 교수</th><th>학점</th><th>강의 시간</th><th>대상 학년</th><th>선수과목</th><th>신청 인원 / 정원</th><th>상태</th><th>신청</th></tr></thead>
              <tbody>
                <tr v-if="!searchedEnrollment"><td colspan="12">검색 조건을 선택한 뒤 조회해 주세요.</td></tr>
                <tr v-for="(course, index) in (searchedEnrollment ? enrollmentRows : [])" :key="course.courseOfferingId">
                  <td>{{ index + 1 }}</td><td>{{ course.subjectCode }}</td><td class="text-left">{{ course.subjectName }}</td><td>{{ course.departmentName }}</td><td>{{ course.professorName }}</td><td>{{ course.credit }}</td><td>{{ course.courseTimeText }}</td><td>{{ course.allowedGradeText }}</td><td class="text-left">{{ course.prerequisiteText }}</td><td>{{ course.enrolledCount }} / {{ course.capacity }} <small v-if="course.waitingCount">· 대기 {{ course.waitingCount }}</small></td><td><StatusBadge :status="course.status" /><small class="status-note">{{ course.statusMessage }}</small></td><td><button class="btn btn-sm" :class="course.status === 'AVAILABLE' ? 'btn-primary' : 'btn-ghost'" :disabled="actionDisabled(course.status)" @click="applyCourse(course)">{{ actionLabel(course.status) }}</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>
      </section>

      <section v-if="activeTab === 'catalog'" class="tab-panel active">
        <Panel title="수강 편람 안내">
          <ul class="notice-list"><li><strong>상시 조회</strong><span>수강 편람은 신청 기간과 관계없이 항상 열람할 수 있습니다.</span></li><li><strong>강의계획서</strong><span>게시 완료된 강의계획서를 확인할 수 있습니다.</span></li></ul>
        </Panel>
        <Panel title="강의 검색 조건">
          <div class="search-mode-row"><label><input v-model="catalogForm.mode" type="radio" value="condition" /> 조건 선택</label><label><input v-model="catalogForm.mode" type="radio" value="direct" /> 교과목명 직접 입력</label></div>
          <div class="search-grid extended"><label>학년도<select v-model="catalogForm.year"><option>2026</option><option>2025</option><option>2024</option></select></label><label>학기<select v-model="catalogForm.term"><option value="FIRST">1학기</option><option value="SECOND">2학기</option><option value="SUMMER">여름</option><option value="WINTER">겨울</option></select></label><label>단과대<select><option>전체</option><option v-for="item in departments.colleges" :key="item">{{ item }}</option></select></label><label>전공<select><option>전체</option><option v-for="item in departments.majors" :key="item">{{ item }}</option></select></label><label>과목 구분<select><option>전체</option><option v-for="item in departments.categories" :key="item">{{ item }}</option></select></label><div class="search-actions"><button class="btn btn-primary" @click="searchCatalog">조회</button><button class="btn btn-ghost" @click="resetCatalog">초기화</button></div></div>
        </Panel>
        <Panel title="개설 강의 목록">
          <div class="table-scroll"><table class="data-table"><thead><tr><th>강의 코드</th><th>강의명</th><th>개설 학과</th><th>담당 교수</th><th>학점</th><th>강의 시간</th><th>정원</th><th>강의계획서 상태</th><th>관리</th></tr></thead><tbody><tr v-if="!searchedCatalog"><td colspan="9">검색 조건을 선택한 뒤 조회해 주세요.</td></tr><tr v-for="course in (searchedCatalog ? catalogRows : [])" :key="course.courseOfferingId"><td>{{ course.subjectCode }}</td><td class="text-left">{{ course.subjectName }}</td><td>{{ course.departmentName }}</td><td>{{ course.professorName }}</td><td>{{ course.credit }}</td><td>{{ course.courseTimeText }}</td><td>{{ course.capacity }}</td><td><StatusBadge :status="course.planStatus || 'PUBLISHED'" :label="planLabel(course.planStatus || 'PUBLISHED')" /></td><td><button class="btn btn-sm btn-ghost">강의계획서 보기</button></td></tr></tbody></table></div>
        </Panel>
      </section>

      <section v-if="activeTab === 'wishlist'" class="tab-panel active">
        <Panel title="희망과목 담기 안내">
          <template #actions><button class="btn btn-primary" @click="confirmAutoApply">자동신청 결과 확인</button></template>
          <ul class="notice-list"><li><strong>희망과목</strong><span>실제 수강신청 전에 원하는 강의를 미리 담습니다.</span></li><li><strong>자동신청</strong><span>미처리 과목은 본 수강신청 기간에 직접 신청해야 합니다.</span></li></ul>
        </Panel>
        <div class="credit-summary"><dl><div><dt>담은 과목</dt><dd><b>{{ wishSummary.wishCount }}</b>과목</dd></div><div><dt>자동신청 선택</dt><dd><b>{{ wishSummary.autoApplyCount }}</b>과목</dd></div><div><dt>자동신청 완료</dt><dd><b>{{ wishSummary.autoDoneCount }}</b>과목</dd></div><div><dt>본 신청 필요</dt><dd><b>{{ wishSummary.manualNeedCount }}</b>과목</dd></div></dl></div>
        <Panel title="검색 조건" subtitle="현재 학기 고정">
          <div class="search-mode-row"><label><input v-model="wishForm.mode" type="radio" value="condition" /> 조건 선택</label><label><input v-model="wishForm.mode" type="radio" value="direct" /> 교과목명 직접 입력</label></div>
          <div class="search-grid extended"><label>단과대<select><option>전체</option><option v-for="item in departments.colleges" :key="item">{{ item }}</option></select></label><label>전공<select><option>전체</option><option v-for="item in departments.majors" :key="item">{{ item }}</option></select></label><label>과목 구분<select><option>전체</option><option v-for="item in departments.categories" :key="item">{{ item }}</option></select></label><div class="search-actions"><button class="btn btn-primary" @click="searchWish">조회</button><button class="btn btn-ghost" @click="resetWish">초기화</button></div></div>
        </Panel>
        <Panel title="희망과목 담기 대상">
          <div class="table-scroll"><table class="data-table"><thead><tr><th>강의 코드</th><th>강의명</th><th>개설 학과</th><th>담당 교수</th><th>학점</th><th>강의 시간</th><th>정원</th><th>상태</th><th>관리</th></tr></thead><tbody><tr v-if="!searchedWish"><td colspan="9">검색 조건을 선택한 뒤 조회해 주세요.</td></tr><tr v-for="course in (searchedWish ? wishCandidateRows : [])" :key="course.courseOfferingId"><td>{{ course.subjectCode }}</td><td class="text-left">{{ course.subjectName }}</td><td>{{ course.departmentName }}</td><td>{{ course.professorName }}</td><td>{{ course.credit }}</td><td>{{ course.courseTimeText }}</td><td>{{ course.capacity }}</td><td><StatusBadge :status="course.wished ? 'DONE' : 'AVAILABLE'" :label="course.wished ? '담기 완료' : '담기 가능'" /></td><td><button class="btn btn-sm btn-primary" :disabled="course.wished" @click="addWish(course)">{{ course.wished ? '이미 담김' : '희망과목 담기' }}</button></td></tr></tbody></table></div>
        </Panel>
        <Panel title="희망과목 목록">
          <div class="table-scroll"><table class="data-table wide-table"><thead><tr><th>번호</th><th>강의 코드</th><th>강의명</th><th>담당 교수</th><th>학점</th><th>강의 시간</th><th>정원</th><th>희망 인원</th><th>자동신청</th><th>처리 결과</th><th>관리</th></tr></thead><tbody><tr v-for="(course, index) in myWishRows" :key="course.wishCourseId"><td>{{ index + 1 }}</td><td>{{ course.subjectCode }}</td><td class="text-left">{{ course.subjectName }}</td><td>{{ course.professorName }}</td><td>{{ course.credit }}</td><td>{{ course.courseTimeText }}</td><td>{{ course.capacity }}</td><td>{{ course.wishCount }}</td><td><label class="inline-check"><input type="checkbox" :checked="course.autoApply" @change="toggleAutoApply(course)" /> 자동신청</label></td><td><StatusBadge :status="course.result" /></td><td><button class="btn btn-sm btn-danger" @click="removeWish(course.wishCourseId)">삭제</button></td></tr></tbody></table></div>
        </Panel>
      </section>

      <section v-if="activeTab === 'timetable'" class="tab-panel active">
        <Panel :title="`${semesterContext.semesterName} 시간표`" :subtitle="`총 ${myEnrolled.length}과목 / ${currentCredit}학점`">
          <div class="timetable-wrap"><table class="timetable"><thead><tr><th>교시</th><th>월</th><th>화</th><th>수</th><th>목</th><th>금</th></tr></thead><tbody><tr v-for="period in 9" :key="period"><th>{{ period }}교시</th><td v-for="day in ['월','화','수','목','금']" :key="day"><div v-if="cellFor(day, period)" class="tt-course"><strong>{{ cellFor(day, period).subjectName }}</strong><span>{{ cellFor(day, period).subjectCode }} · {{ cellFor(day, period).professorName }}</span></div></td></tr></tbody></table></div>
        </Panel>
      </section>
    </main>
  </div>
</template>
