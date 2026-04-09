<template>
  <div class="cart-page">
    <div class="page-noise"></div>

    <div class="cart-shell">
      <div class="cart-header">
        <div class="header-row">
          <div>
            <div class="cart-chip">MODEL J SHOP ・ ORDER HISTORY</div>
            <h1 class="cart-title">{{ memEmail || "ประวัติการสั่งซื้อ" }}</h1>
            <p class="cart-subtitle">รายการคำสั่งซื้อทั้งหมดของบัญชีนี้</p>
          </div>

          <button
            v-if="role === 'admin'"
            class="admin-tools-btn"
            @click="goAdminTools"
          >
            AdminTools
          </button>
        </div>
      </div>

      <div class="table-card">
        <div class="table-responsive">
          <table class="table order-table align-middle text-center mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>เลขที่</th>
                <th>วันที่</th>
                <th>จำนวน</th>
                <th>ยอดเงิน</th>
                <th>สถานะ</th>
                <th>ดูรายละเอียด</th>
              </tr>
            </thead>

            <tbody>
              <tr v-if="cart.length === 0">
                <td colspan="7" class="empty-cell">ยังไม่มีประวัติการสั่งซื้อ</td>
              </tr>

              <tr v-for="(ct, index) in cart" :key="ct.cartId || index">
                <td>{{ ct.row_number }}</td>
                <td>{{ ct.cartId }}</td>
                <td>{{ formattedDate(ct.cartDate) }}</td>
                <td>{{ Number(ct.sqty ?? 0) }}</td>
                <td>{{ Number(ct.sprice ?? 0).toLocaleString() }}</td>
                <td>
                  <span v-if="ct.cartCf" class="status-badge success">ยืนยันแล้ว</span>
                  <span v-else class="status-badge warning">ยังไม่ยืนยัน</span>
                </td>
                <td>
                  <router-link :to="`/cartshow/${ct.cartId}`" class="detail-btn">
                    รายละเอียด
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
import { onMounted, ref } from "vue"
import { useRouter } from "vue-router"
import axios from "axios"

axios.defaults.withCredentials = true

const router = useRouter()
const cart = ref([])
const memEmail = ref(null)
const role = ref(null)

const formattedDate = (dateStr) => {
  if (!dateStr) return "-"
  const date = new Date(dateStr)
  if (isNaN(date)) return "-"

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

onMounted(async () => {
  await getMember()
  await getCartList()
})

const getMember = async () => {
  try {
    const res = await axios.get("http://localhost:3000/members/detail")
    memEmail.value = res.data.memEmail
    role.value = res.data.role
  } catch (err) {
    console.log(err.message)
  }
}

const getCartList = async () => {
  try {
    const customer = { id: memEmail.value }
    const res = await axios.post("http://localhost:3000/carts/getcartbycus", customer)
    cart.value = res.data
  } catch (err) {
    console.error(err)
  }
}

const goAdminTools = () => {
  router.push("/admintools")
}
</script>

<style scoped>
.cart-page {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  padding: 110px 20px 50px;
  background:
    linear-gradient(rgba(10, 10, 18, 0.72), rgba(8, 8, 16, 0.9)),
    url("/image/japan-wallpaper.gif") center/cover no-repeat fixed;
}

.cart-page::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 16% 18%, rgba(255, 77, 109, 0.14), transparent 28%),
    radial-gradient(circle at 84% 16%, rgba(0, 229, 255, 0.12), transparent 25%),
    radial-gradient(circle at 50% 94%, rgba(255, 170, 0, 0.1), transparent 30%);
  pointer-events: none;
}

.page-noise {
  position: absolute;
  inset: 0;
  opacity: 0.12;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 34px 34px;
}

.cart-shell {
  position: relative;
  z-index: 1;
  width: min(1220px, 100%);
  margin: 0 auto;
}

.cart-header {
  margin-bottom: 22px;
}

.header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 18px;
  flex-wrap: wrap;
}

.cart-chip {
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

.cart-title {
  margin: 0;
  color: #fff;
  font-size: 52px;
  font-weight: 900;
  word-break: break-word;
}

.cart-subtitle {
  margin: 10px 0 0;
  color: #b7c2d2;
  font-size: 16px;
}

.admin-tools-btn {
  min-width: 160px;
  height: 50px;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, #ff4d6d, #7b61ff);
  color: #fff;
  font-weight: 900;
  font-size: 15px;
  box-shadow: 0 10px 30px rgba(123, 97, 255, 0.28);
  transition: 0.25s ease;
}

.admin-tools-btn:hover {
  transform: translateY(-2px);
}

.table-card {
  border-radius: 28px;
  overflow: hidden;
  backdrop-filter: blur(18px);
  background: linear-gradient(180deg, rgba(10, 14, 28, 0.96), rgba(8, 11, 22, 0.9));
  border: 1px solid rgba(255,255,255,0.08);
  box-shadow:
    0 18px 55px rgba(0,0,0,0.38),
    0 0 36px rgba(0,255,213,0.08);
}

.order-table {
  color: #fff;
}

.order-table thead th {
  background: rgba(255,255,255,0.06);
  color: #fff3e2;
  border-color: rgba(255,255,255,0.08);
  font-size: 18px;
  font-weight: 800;
  padding: 20px 16px;
  white-space: nowrap;
}

.order-table tbody td {
  background: transparent;
  color: #e9eef5;
  border-color: rgba(255,255,255,0.06);
  padding: 20px 16px;
  font-size: 17px;
  vertical-align: middle;
}

.order-table tbody tr:hover td {
  background: rgba(255,255,255,0.04);
}

.empty-cell {
  color: #cbd6e2 !important;
  padding: 26px !important;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 120px;
  padding: 10px 14px;
  border-radius: 14px;
  font-weight: 800;
  font-size: 15px;
}

.status-badge.success {
  background: rgba(31, 211, 138, 0.2);
  color: #9affcb;
  border: 1px solid rgba(31, 211, 138, 0.32);
}

.status-badge.warning {
  background: rgba(255, 193, 7, 0.18);
  color: #ffd86a;
  border: 1px solid rgba(255, 193, 7, 0.28);
}

.detail-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 0 18px;
  border-radius: 14px;
  background: linear-gradient(145deg, #28dcff, #007bff);
  color: #fff;
  text-decoration: none;
  font-weight: 800;
  transition: 0.25s ease;
}

.detail-btn:hover {
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .cart-page {
    padding: 94px 12px 34px;
  }

  .cart-title {
    font-size: 34px;
  }

  .header-row {
    flex-direction: column;
    align-items: stretch;
  }

  .admin-tools-btn {
    width: 100%;
  }

  .order-table thead th,
  .order-table tbody td {
    font-size: 14px;
    padding: 14px 10px;
  }

  .status-badge {
    min-width: 96px;
    font-size: 13px;
  }

  .detail-btn {
    min-height: 40px;
    padding: 0 14px;
    font-size: 14px;
  }
}
</style>