<script setup>
import { computed, ref } from 'vue'
import AppHeader from '../components/AppHeader.vue'
import SidebarTabs from '../components/SidebarTabs.vue'
import Panel from '../components/Panel.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { increaseRequests, staffStats } from '../data/mockData'
import { useAuth } from '../stores/authStore'

const auth = useAuth()
const session = computed(() => ({
  id: auth.user?.loginId || auth.user?.id || auth.user?.memberId || '',
  name: auth.user?.name || '',
  role: auth.user?.role || 'STAFF',
  department: auth.user?.department || auth.user?.departmentName || '소속 정보 없음',
}))
const activeTab = ref('dashboard')
const tabs = [
  { key: 'dashboard', label: '현황 대시보드' },
  { key: 'semester', label: '학기/일정 관리' },
  { key: 'courses', label: '개설 강의 관리' },
  { key: 'requests', label: '증원 요청 관리' },
]
</script>

<template>
  <AppHeader :user="session" title="교직원 포털" breadcrumb="홈 > 교직원 > 학사 운영" />
  <div class="app-layout layout-inner">
    <SidebarTabs title="학사 운영" :tabs="tabs" v-model:active-tab="activeTab" />
    <main class="content-area">
      <div class="content-header"><h2>교직원 학사 운영</h2><p>학기, 개설 강의, 수강신청 현황, 증원 요청을 관리합니다.</p></div>

      <section v-if="activeTab === 'dashboard'" class="tab-panel active">
        <div class="credit-summary"><dl><div v-for="item in staffStats" :key="item.label"><dt>{{ item.label }}</dt><dd><b>{{ item.value }}</b></dd></div></dl></div>
        <Panel title="수강신청 현황" subtitle="2026학년도 1학기">
          <div class="table-scroll"><table class="data-table"><thead><tr><th>강의 코드</th><th>강의명</th><th>담당 교수</th><th>정원</th><th>신청</th><th>대기</th><th>충원율</th></tr></thead><tbody><tr><td>CSE2001</td><td class="text-left">자료구조</td><td>박교수</td><td>40</td><td>28</td><td>0</td><td>70%</td></tr><tr><td>CSE4001</td><td class="text-left">캡스톤디자인</td><td>박교수</td><td>40</td><td>40</td><td>8</td><td>100%</td></tr></tbody></table></div>
        </Panel>
      </section>

      <section v-if="activeTab === 'semester'" class="tab-panel active">
        <Panel title="학기 및 수강신청 일정 관리">
          <div class="form-grid two"><label>학년도<input value="2026" /></label><label>학기<select><option>1학기</option><option>2학기</option></select></label><label>수강편람 시작<input value="2026-01-15 09:00" /></label><label>희망과목 담기<input value="2026-02-01 09:00 ~ 2026-02-05 18:00" /></label><label>자동신청 결과<input value="2026-02-07 10:00" /></label><label>본 수강신청<input value="2026-03-01 09:00 ~ 2026-03-07 18:00" /></label></div>
          <div class="form-actions"><button class="btn btn-primary">일정 저장</button></div>
        </Panel>
      </section>

      <section v-if="activeTab === 'courses'" class="tab-panel active">
        <Panel title="개설 강의 등록/수정">
          <div class="form-grid three"><label>교과목 코드<input placeholder="CSE2001" /></label><label>담당 교수<input placeholder="박교수" /></label><label>정원<input type="number" value="40" /></label><label>강의 요일<select><option>월</option><option>화</option><option>수</option><option>목</option><option>금</option></select></label><label>시작 교시<input type="number" value="1" /></label><label>종료 교시<input type="number" value="2" /></label></div>
          <div class="form-actions"><button class="btn btn-primary">개설 강의 저장</button></div>
        </Panel>
        <Panel title="개설 강의 목록"><div class="table-scroll"><table class="data-table"><thead><tr><th>강의 코드</th><th>강의명</th><th>교수</th><th>시간</th><th>정원</th><th>상태</th><th>관리</th></tr></thead><tbody><tr><td>CSE2001</td><td class="text-left">자료구조</td><td>박교수</td><td>월 1~2교시</td><td>40</td><td><StatusBadge status="AVAILABLE" label="개설" /></td><td><button class="btn btn-sm btn-ghost">수정</button></td></tr></tbody></table></div></Panel>
      </section>

      <section v-if="activeTab === 'requests'" class="tab-panel active">
        <Panel title="증원 요청 관리" subtitle="교수 요청 승인/반려">
          <div class="table-scroll"><table class="data-table wide-table"><thead><tr><th>번호</th><th>강의 코드</th><th>강의명</th><th>교수</th><th>현재 정원</th><th>요청 정원</th><th>요청 사유</th><th>상태</th><th>처리</th></tr></thead><tbody><tr v-for="request in increaseRequests" :key="request.id"><td>{{ request.id }}</td><td>{{ request.courseCode }}</td><td class="text-left">{{ request.courseName }}</td><td>{{ request.professor }}</td><td>{{ request.current }}</td><td>{{ request.requested }}</td><td class="text-left">{{ request.reason }}</td><td><StatusBadge :status="request.status === 'APPROVED' ? 'ENROLLED' : 'WAITING'" :label="request.status === 'APPROVED' ? '승인' : '대기'" /></td><td><button class="btn btn-sm btn-primary">승인</button><button class="btn btn-sm btn-danger">반려</button></td></tr></tbody></table></div>
        </Panel>
        <Panel title="자동신청 반영" subtitle="본 수강신청 시작 전 교직원 처리 작업"><p class="section-description">희망과목 자동신청 결과가 DONE인 과목을 실제 수강신청 데이터로 반영하는 API 연결 예정 영역입니다.</p><button class="btn btn-primary">자동신청 반영 실행</button></Panel>
      </section>
    </main>
  </div>
</template>
