<script setup>
import { computed, ref } from 'vue'
import AppHeader from '../components/AppHeader.vue'
import SidebarTabs from '../components/SidebarTabs.vue'
import Panel from '../components/Panel.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { professorCourses } from '../data/mockData'
import { useAuth } from '../stores/authStore'

const auth = useAuth()
const session = computed(() => ({
  id: auth.user?.loginId || auth.user?.id || auth.user?.memberId || '',
  name: auth.user?.name || '',
  role: auth.user?.role || 'PROFESSOR',
  department: auth.user?.department || auth.user?.departmentName || '소속 정보 없음',
}))
const activeTab = ref('courses')
const tabs = [
  { key: 'courses', label: '담당 강의' },
  { key: 'roster', label: '수강생 명단' },
  { key: 'plans', label: '강의계획서' },
  { key: 'capacity', label: '증원 요청' },
]
const selectedCourse = ref(professorCourses[0])
const requestForm = ref({ requested: 45, reason: '졸업 예정자 수강 수요 반영' })
</script>

<template>
  <AppHeader :user="session" title="교수 포털" breadcrumb="홈 > 교수 > 강의 관리" />
  <div class="app-layout layout-inner">
    <SidebarTabs title="강의 관리" :tabs="tabs" v-model:active-tab="activeTab" />
    <main class="content-area">
      <div class="content-header"><h2>교수 강의 관리</h2><p>담당 강의, 수강생, 강의계획서, 증원 요청을 관리합니다.</p></div>

      <section v-if="activeTab === 'courses'" class="tab-panel active">
        <div class="credit-summary"><dl><div><dt>담당 강의</dt><dd><b>{{ professorCourses.length }}</b>과목</dd></div><div><dt>총 수강생</dt><dd><b>{{ professorCourses.reduce((sum, item) => sum + item.enrolled, 0) }}</b>명</dd></div><div><dt>대기 인원</dt><dd><b>{{ professorCourses.reduce((sum, item) => sum + item.waiting, 0) }}</b>명</dd></div><div><dt>계획서 게시</dt><dd><b>2</b>건</dd></div></dl></div>
        <Panel title="담당 강의 목록" subtitle="2026학년도 1학기">
          <div class="table-scroll"><table class="data-table"><thead><tr><th>강의 코드</th><th>강의명</th><th>강의 시간</th><th>정원</th><th>수강</th><th>대기</th><th>강의계획서</th><th>관리</th></tr></thead><tbody><tr v-for="course in professorCourses" :key="course.id"><td>{{ course.code }}</td><td class="text-left">{{ course.name }}</td><td>{{ course.time }}</td><td>{{ course.capacity }}</td><td>{{ course.enrolled }}</td><td>{{ course.waiting }}</td><td><StatusBadge :status="course.planStatus" :label="course.planStatus === 'DRAFT' ? '작성 중' : '게시 완료'" /></td><td><button class="btn btn-sm btn-primary" @click="selectedCourse = course; activeTab = 'roster'">상세 보기</button></td></tr></tbody></table></div>
        </Panel>
      </section>

      <section v-if="activeTab === 'roster'" class="tab-panel active">
        <Panel :title="`${selectedCourse.name} 수강생 명단`" :subtitle="`${selectedCourse.enrolled}/${selectedCourse.capacity}명`">
          <div class="table-scroll"><table class="data-table"><thead><tr><th>번호</th><th>학번</th><th>이름</th><th>학과</th><th>학년</th><th>신청 구분</th><th>상태</th></tr></thead><tbody><tr v-for="index in 8" :key="index"><td>{{ index }}</td><td>2020{{ String(index).padStart(5, '0') }}</td><td>학생{{ index }}</td><td>정보컴퓨터공학부</td><td>{{ index % 4 + 1 }}학년</td><td>{{ index % 2 ? '직접 신청' : '자동 신청' }}</td><td><StatusBadge status="ENROLLED" label="수강 확정" /></td></tr></tbody></table></div>
        </Panel>
      </section>

      <section v-if="activeTab === 'plans'" class="tab-panel active">
        <Panel title="강의계획서 작성" subtitle="초안 작성 후 게시 처리 예정">
          <div class="form-grid two"><label>강의 선택<select><option v-for="course in professorCourses" :key="course.id">{{ course.code }} · {{ course.name }}</option></select></label><label>게시 상태<select><option>작성 중</option><option>게시 완료</option><option>게시 후 수정 중</option></select></label><label class="span-2">강의 개요<textarea rows="4">자료구조의 기본 개념과 활용을 학습합니다.</textarea></label><label class="span-2">평가 방법<textarea rows="3">중간 30%, 기말 35%, 과제 25%, 출석 10%</textarea></label></div>
          <div class="form-actions"><button class="btn btn-ghost">임시 저장</button><button class="btn btn-primary">게시</button></div>
        </Panel>
      </section>

      <section v-if="activeTab === 'capacity'" class="tab-panel active">
        <Panel title="증원 요청" subtitle="교직원 승인 후 정원 변경">
          <div class="form-grid two"><label>강의<select><option v-for="course in professorCourses" :key="course.id">{{ course.code }} · {{ course.name }} 현재 {{ course.capacity }}명</option></select></label><label>요청 정원<input v-model="requestForm.requested" type="number" /></label><label class="span-2">요청 사유<textarea v-model="requestForm.reason" rows="4" /></label></div>
          <div class="form-actions"><button class="btn btn-primary">증원 요청 등록</button></div>
        </Panel>
        <Panel title="요청 처리 현황"><div class="table-scroll"><table class="data-table"><thead><tr><th>강의</th><th>현재 정원</th><th>요청 정원</th><th>사유</th><th>상태</th></tr></thead><tbody><tr><td>캡스톤디자인</td><td>40</td><td>48</td><td class="text-left">졸업 예정자 수강 수요 반영</td><td><StatusBadge status="WAITING" label="검토 중" /></td></tr></tbody></table></div></Panel>
      </section>
    </main>
  </div>
</template>
