<template>
  <div class="admin-page">
    <div class="admin-shell">
      <div class="admin-header">
        <div>
          <div class="admin-chip">MODEL J SHOP ・ ADMIN TOOLS</div>
          <h1 class="admin-title">Admin Tools</h1>
          <p class="admin-subtitle">จัดการสมาชิก และดูรายการซื้อทั้งหมดในหน้าเดียว</p>
        </div>

        <button class="back-btn" @click="goBack">ย้อนกลับ</button>
      </div>

      <!-- tabs -->
      <div class="section-tabs">
        <button
          class="section-tab"
          :class="{ active: activeTab === 'members' }"
          @click="activeTab = 'members'"
        >
          จัดการสมาชิก
        </button>

        <button
          class="section-tab"
          :class="{ active: activeTab === 'orders' }"
          @click="openOrdersTab"
        >
          รายการซื้อทั้งหมด
        </button>
      </div>

      <!-- members -->
      <div v-if="activeTab === 'members'" class="admin-card">
        <div class="table-responsive">
          <table class="table admin-table text-center align-middle mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>ชื่อ</th>
                <th>อีเมล</th>
                <th>role ปัจจุบัน</th>
                <th>เปลี่ยนสถานะ</th>
                <th>บันทึก</th>
              </tr>
            </thead>

            <tbody>
              <tr v-if="members.length === 0">
                <td colspan="6" class="empty-cell">ไม่พบข้อมูลสมาชิก</td>
              </tr>

              <tr v-for="(m, index) in members" :key="m.memEmail">
                <td>{{ index + 1 }}</td>
                <td>{{ m.memName }}</td>
                <td>{{ m.memEmail }}</td>
                <td>
                  <span :class="['role-badge', m.role]">
                    {{ m.role }}
                  </span>
                </td>
                <td>
                  <select v-model="m.newRole" class="role-select">
                    <option value="member">member</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td>
                  <button class="save-btn" @click="saveRole(m)">บันทึก</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- orders -->
      <div v-if="activeTab === 'orders'" class="admin-card">
        <div class="orders-topbar">
          <input
            v-model="searchText"
            type="text"
            class="search-input"
            placeholder="ค้นหาด้วย Email หรือ รหัสคำสั่งซื้อ..."
          />
        </div>

        <div class="table-responsive">
          <table class="table admin-table text-center align-middle mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>รหัสคำสั่งซื้อ</th>
                <th>ลูกค้า</th>
                <th>ชื่อ</th>
                <th>Role</th>
                <th>จำนวน</th>
                <th>ยอดรวม</th>
                <th>สถานะ</th>
                <th>รายละเอียด</th>
              </tr>
            </thead>

            <tbody>
              <tr v-if="filteredOrders.length === 0">
                <td colspan="9" class="empty-cell">ไม่พบรายการสั่งซื้อ</td>
              </tr>

              <tr v-for="order in filteredOrders" :key="order.cartId">
                <td>{{ order.row_number }}</td>
                <td>{{ order.cartId }}</td>
                <td>{{ order.cusId }}</td>
                <td>{{ order.memName || '-' }}</td>
                <td>
                  <span
                    class="role-badge"
                    :class="order.role === 'admin' ? 'admin' : 'member'"
                  >
                    {{ order.role || 'member' }}
                  </span>
                </td>
                <td>{{ Number(order.sqty || 0) }}</td>
                <td>{{ Number(order.sprice || 0).toLocaleString() }}</td>
                <td>
                  <span v-if="order.cartCf" class="status-badge success">สำเร็จ</span>
                  <span v-else class="status-badge warning">รอดำเนินการ</span>
                </td>
                <td>
                  <router-link :to="`/cartshow/${order.cartId}`" class="detail-btn">
                    ดูรายละเอียด
                  </router-link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue"
import { useRouter } from "vue-router"
import axios from "axios"

axios.defaults.withCredentials = true

const router = useRouter()

const activeTab = ref("members")
const members = ref([])
const orders = ref([])
const searchText = ref("")

onMounted(() => {
  getMembers()
})

const getMembers = async () => {
  try {
    const res = await axios.get("http://localhost:3000/members/all")
    members.value = res.data.map(item => ({
      ...item,
      newRole: item.role
    }))
  } catch (err) {
    console.error(err)
    alert("โหลดข้อมูลสมาชิกไม่สำเร็จ")
  }
}

const saveRole = async (member) => {
  try {
    const res = await axios.post("http://localhost:3000/members/update-role", {
      memEmail: member.memEmail,
      role: member.newRole
    })

    member.role = member.newRole
    alert(res.data.message || "บันทึกสำเร็จ")
  } catch (err) {
    console.error(err)
    alert("อัปเดต role ไม่สำเร็จ")
  }
}

const getAllOrders = async () => {
  try {
    const res = await axios.get("http://localhost:3000/carts/all-history")
    orders.value = res.data
  } catch (err) {
    console.error(err)
    alert("โหลดรายการซื้อทั้งหมดไม่สำเร็จ")
  }
}

const openOrdersTab = async () => {
  activeTab.value = "orders"
  if (orders.value.length === 0) {
    await getAllOrders()
  }
}

const filteredOrders = computed(() => {
  const keyword = searchText.value.trim().toLowerCase()
  if (!keyword) return orders.value

  return orders.value.filter(order => {
    const cartId = String(order.cartId || "").toLowerCase()
    const cusId = String(order.cusId || "").toLowerCase()
    const memName = String(order.memName || "").toLowerCase()
    return (
      cartId.includes(keyword) ||
      cusId.includes(keyword) ||
      memName.includes(keyword)
    )
  })
})

const goBack = () => {
  router.back()
}
</script>

<style scoped>
.admin-page {
  min-height: 100vh;
  padding: 110px 20px 50px;
  background:
    linear-gradient(rgba(10, 10, 18, 0.72), rgba(8, 8, 16, 0.9)),
    url("/image/japan-wallpaper.gif") center/cover no-repeat fixed;
}

.admin-shell {
  width: min(1320px, 100%);
  margin: 0 auto;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.admin-chip {
  display: inline-block;
  margin-bottom: 14px;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.09);
  color: #ffe8c8;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1px;
}

.admin-title {
  margin: 0;
  color: #fff;
  font-size: 48px;
  font-weight: 900;
}

.admin-subtitle {
  margin-top: 10px;
  color: #b7c2d2;
}

.section-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.section-tab {
  border: none;
  border-radius: 14px;
  padding: 12px 18px;
  color: #dce6f7;
  font-weight: 800;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.08);
  transition: 0.25s ease;
}

.section-tab.active {
  background: linear-gradient(135deg, #ff4d6d, #7b61ff);
  color: #fff;
  box-shadow: 0 10px 30px rgba(123, 97, 255, 0.28);
}

.back-btn,
.save-btn {
  border: none;
  border-radius: 14px;
  padding: 12px 18px;
  color: #fff;
  font-weight: 800;
  background: linear-gradient(145deg, #28dcff, #007bff);
}

.admin-card {
  border-radius: 28px;
  overflow: hidden;
  backdrop-filter: blur(18px);
  background: linear-gradient(180deg, rgba(10, 14, 28, 0.96), rgba(8, 11, 22, 0.9));
  border: 1px solid rgba(255,255,255,0.08);
  box-shadow:
    0 18px 55px rgba(0,0,0,0.38),
    0 0 36px rgba(0,255,213,0.08);
}

.table-responsive {
  background: transparent !important;
}

.admin-table {
  --bs-table-bg: transparent !important;
  --bs-table-color: #f3f7ff !important;
  --bs-table-border-color: rgba(255,255,255,0.08) !important;
  --bs-table-striped-bg: rgba(255,255,255,0.03) !important;
  --bs-table-hover-bg: rgba(255,255,255,0.05) !important;
  --bs-table-hover-color: #ffffff !important;
  width: 100%;
  margin-bottom: 0;
  background: transparent !important;
  color: #f3f7ff !important;
}

.admin-table thead,
.admin-table tbody,
.admin-table tr,
.admin-table th,
.admin-table td {
  background: transparent !important;
  color: #f3f7ff !important;
  border-color: rgba(255,255,255,0.08) !important;
}

.admin-table thead th {
  background: rgba(255,255,255,0.08) !important;
  color: #fff3e2 !important;
  padding: 20px 16px;
  font-weight: 800;
  font-size: 17px;
}

.admin-table tbody td {
  padding: 18px 14px;
  font-size: 16px;
  color: #eef4ff !important;
}

.admin-table tbody tr:hover td {
  background: rgba(255,255,255,0.04) !important;
}

.empty-cell {
  color: #cbd6e2 !important;
  padding: 26px !important;
}

.role-select {
  width: 130px;
  height: 42px;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.15);
  background: rgba(255,255,255,0.08);
  color: #fff;
  text-align: center;
  font-weight: 700;
}

.role-select option {
  color: #000;
  background: #fff;
}

.role-badge {
  display: inline-block;
  min-width: 90px;
  padding: 8px 14px;
  border-radius: 12px;
  font-weight: 800;
  text-transform: uppercase;
}

.role-badge.admin {
  background: rgba(255, 77, 109, 0.18);
  color: #ff95a8 !important;
  border: 1px solid rgba(255, 77, 109, 0.35);
}

.role-badge.member {
  background: rgba(40, 220, 255, 0.16);
  color: #8fefff !important;
  border: 1px solid rgba(40, 220, 255, 0.35);
}

.orders-topbar {
  padding: 18px 18px 0;
}

.search-input {
  width: 100%;
  height: 48px;
  border-radius: 14px;
  border: 1px solid rgba(255,255,255,0.08);
  background: rgba(255,255,255,0.06);
  color: #fff;
  padding: 0 16px;
  outline: none;
}

.search-input::placeholder {
  color: #aebbd1;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 110px;
  padding: 9px 14px;
  border-radius: 12px;
  font-weight: 800;
  font-size: 14px;
}

.status-badge.success {
  background: rgba(31, 211, 138, 0.2);
  color: #9affcb !important;
  border: 1px solid rgba(31, 211, 138, 0.32);
}

.status-badge.warning {
  background: rgba(255, 193, 7, 0.18);
  color: #ffd86a !important;
  border: 1px solid rgba(255, 193, 7, 0.28);
}

.detail-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 0 14px;
  border-radius: 12px;
  background: linear-gradient(145deg, #28dcff, #007bff);
  color: #fff;
  text-decoration: none;
  font-weight: 800;
}

@media (max-width: 768px) {
  .admin-title {
    font-size: 34px;
  }

  .section-tabs {
    flex-direction: column;
  }

  .section-tab {
    width: 100%;
  }
}
</style>