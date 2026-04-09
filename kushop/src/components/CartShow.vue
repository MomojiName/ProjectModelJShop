<template>
  <div class="cartshow-page" v-if="memEmail == cusId">
    <div class="page-noise"></div>

    <div class="cartshow-shell">
      <section
        v-for="(ct, index) in cart"
        :key="index"
        class="summary-card"
      >
        <div class="summary-top">
          <div class="summary-left">
            <div class="summary-chip">MODEL J SHOP ・ ORDER DETAIL</div>
            <h1 class="summary-title">คำสั่งซื้อเลขที่ {{ ct.cartId }}</h1>
            <p class="summary-date">สั่งซื้อวันที่ {{ formattedDate(ct.cartDate) }}</p>
          </div>

          <div class="summary-right">
            <div class="summary-stat">
              จำนวนสินค้า <span>{{ ct.sqty }}</span> ชิ้น
            </div>
            <div class="summary-stat total">
              ยอดเงิน <span>{{ Number(ct.sprice ?? 0).toLocaleString() }}</span> บาท
            </div>
          </div>
        </div>

        <div class="summary-actions">
          <button class="danger-btn" @click="removeCart">
            ลบตะกร้าสินค้า
          </button>

          <button class="primary-btn" @click="confirmOrder">
            ยืนยันสั่งสินค้า
          </button>
        </div>
      </section>

      <section class="detail-table-card">
        <div class="table-responsive">
          <table class="table detail-table align-middle mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>รหัสสินค้า</th>
                <th>ชื่อสินค้า</th>
                <th class="text-end">ราคาต่อหน่วย</th>
                <th class="text-center">จำนวน</th>
                <th class="text-end">เป็นเงิน</th>
                <th class="text-center">จัดการ</th>
              </tr>
            </thead>

            <tbody>
              <tr v-if="cartDtl.length === 0">
                <td colspan="7" class="empty-cell text-center">ไม่มีรายการสินค้า</td>
              </tr>

              <tr v-for="(ctd, pdId) in cartDtl" :key="pdId">
                <td>{{ ctd.row_number }}</td>
                <td>{{ ctd.pdId }}</td>
                <td class="product-name-cell">{{ ctd.pdName }}</td>
                <td class="text-end">{{ Number(ctd.price).toLocaleString() }}</td>

                <td class="text-center">
                  <div class="qty-box">
                    <button class="qty-btn minus" @click="updateQty(ctd.pdId, 'remove')">-</button>
                    <span class="qty-value">{{ ctd.qty }}</span>
                    <button class="qty-btn plus" @click="updateQty(ctd.pdId, 'add')">+</button>
                  </div>
                </td>

                <td class="text-end">{{ Number(ctd.price * ctd.qty).toLocaleString() }}</td>

                <td class="text-center">
                  <button class="remove-item-btn" @click="removeItem(ctd.pdId)">
                    ลบ
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </div>

  <div v-else class="unauthorized-page">
    <div class="unauthorized-box">
      คุณไม่มีสิทธิ์ดูรายการนี้
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue"
import { useRoute, useRouter } from "vue-router"
import axios from "axios"
import { useCartStore } from "@/stores/cartStore"

axios.defaults.withCredentials = true

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()

const cart = ref([])
const cartDtl = ref([])
const cartId = ref(null)
const cusId = ref(null)
const memEmail = ref(null)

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
  cartId.value = route.params.cartId
  await getCart()
  await getCartDtl()
})

const getMember = async () => {
  try {
    const res = await axios.get("http://localhost:3000/members/detail")
    memEmail.value = res.data.memEmail
  } catch (err) {
    console.log(err.message)
  }
}

const getCart = async () => {
  try {
    const res = await axios.get(`http://localhost:3000/carts/getcart/${cartId.value}`)
    cart.value = res.data
    if (cart.value.length > 0) {
      cusId.value = cart.value[0].cusId
    }
  } catch (err) {
    console.error(err)
  }
}

const getCartDtl = async () => {
  try {
    const res = await axios.get(`http://localhost:3000/carts/getcartdtl/${cartId.value}`)
    cartDtl.value = res.data
  } catch (err) {
    console.error(err)
  }
}

const updateQty = async (pdId, type) => {
  try {
    await axios.post("http://localhost:3000/carts/updateqty", {
      cartId: cartId.value,
      pdId,
      type
    })

    cartStore.setId(cartId.value)
    cartStore.updateQty()

    await getCart()
    await getCartDtl()
  } catch (err) {
    console.error(err)
  }
}

const removeItem = async (pdId) => {
  if (!confirm("ยืนยันลบรายการสินค้านี้ ?")) return

  try {
    await axios.delete(`http://localhost:3000/carts/${cartId.value}/${pdId}`)

    cartStore.setId(cartId.value)
    cartStore.updateQty()

    await getCart()
    await getCartDtl()
  } catch (err) {
    console.error(err)
  }
}

const removeCart = async () => {
  if (!confirm("ยืนยันลบตะกร้าทั้งหมด ?")) return

  try {
    await axios.delete(`http://localhost:3000/carts/${cartId.value}`)
    cartStore.resetCart()
    alert("ลบตะกร้าสำเร็จ")
    router.push("/cartlist")
  } catch (err) {
    console.error(err)
  }
}

const confirmOrder = async () => {
  if (!confirm("ยืนยันสั่งซื้อสินค้า ?")) return

  try {
    await axios.post("http://localhost:3000/carts/confirm", {
      cartId: cartId.value
    })

    cartStore.resetCart()
    alert("ยืนยันคำสั่งซื้อเรียบร้อย")
    router.push("/cartlist")
  } catch (err) {
    console.error(err)
  }
}
</script>

<style scoped>
.cartshow-page,
.unauthorized-page {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  padding: 110px 20px 50px;
  background:
    linear-gradient(rgba(10, 10, 18, 0.72), rgba(8, 8, 16, 0.9)),
    url("/image/japan-wallpaper.gif") center/cover no-repeat fixed;
}

.cartshow-page::before,
.unauthorized-page::before {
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

.cartshow-shell {
  position: relative;
  z-index: 1;
  width: min(1420px, 100%);
  margin: 0 auto;
}

.summary-card,
.detail-table-card,
.unauthorized-box {
  border-radius: 30px;
  overflow: hidden;
  backdrop-filter: blur(18px);
  background: linear-gradient(180deg, rgba(10, 14, 28, 0.96), rgba(8, 11, 22, 0.9));
  border: 1px solid rgba(255,255,255,0.08);
  box-shadow:
    0 18px 55px rgba(0,0,0,0.38),
    0 0 36px rgba(0,255,213,0.08);
}

.summary-card {
  padding: 28px;
  margin-bottom: 26px;
}

.summary-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}

.summary-chip {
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

.summary-title {
  margin: 0;
  color: #7bbcff;
  font-size: 44px;
  font-weight: 900;
}

.summary-date {
  margin: 8px 0 0;
  color: #d4deea;
  font-size: 20px;
  font-weight: 600;
}

.summary-right {
  text-align: right;
}

.summary-stat {
  color: #dbe6f2;
  font-size: 20px;
  margin-bottom: 8px;
}

.summary-stat span {
  color: #fff;
  font-weight: 900;
}

.summary-stat.total {
  color: #ff9f9f;
}

.summary-stat.total span {
  color: #ffcf70;
}

.summary-actions {
  margin-top: 26px;
  display: flex;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.primary-btn,
.danger-btn {
  min-height: 60px;
  padding: 0 24px;
  border: none;
  border-radius: 18px;
  font-size: 22px;
  font-weight: 800;
  color: #fff;
  cursor: pointer;
  transition: 0.25s ease;
}

.primary-btn {
  background: linear-gradient(145deg, #28dcff, #007bff);
}

.danger-btn {
  background: linear-gradient(145deg, #ff5f6d, #ff2d55);
}

.primary-btn:hover,
.danger-btn:hover {
  transform: translateY(-2px);
}

.detail-table-card {
  padding: 0;
}

.detail-table {
  color: #fff;
}

.detail-table thead th {
  background: rgba(255,255,255,0.06);
  color: #fff3e2;
  border-color: rgba(255,255,255,0.08);
  font-size: 18px;
  font-weight: 800;
  padding: 20px 14px;
  white-space: nowrap;
}

.detail-table tbody td {
  background: transparent;
  color: #e9eef5;
  border-color: rgba(255,255,255,0.06);
  padding: 20px 14px;
  font-size: 17px;
  vertical-align: middle;
}

.detail-table tbody tr:hover td {
  background: rgba(255,255,255,0.04);
}

.product-name-cell {
  min-width: 320px;
}

.empty-cell {
  color: #cbd6e2 !important;
  padding: 24px !important;
}

.qty-box {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.qty-btn {
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 12px;
  color: #fff;
  font-size: 22px;
  font-weight: 800;
  cursor: pointer;
}

.qty-btn.minus {
  background: linear-gradient(145deg, #ff5f6d, #ff2d55);
}

.qty-btn.plus {
  background: linear-gradient(145deg, #1fd38a, #0ca86d);
}

.qty-value {
  min-width: 24px;
  text-align: center;
  font-size: 18px;
  font-weight: 800;
  color: #fff;
}

.remove-item-btn {
  min-height: 42px;
  padding: 0 16px;
  border: 1px solid rgba(255, 95, 109, 0.45);
  border-radius: 12px;
  background: rgba(255, 95, 109, 0.08);
  color: #ffb5be;
  font-weight: 800;
  cursor: pointer;
}

.unauthorized-box {
  position: relative;
  z-index: 1;
  width: min(700px, 100%);
  margin: 0 auto;
  padding: 40px 26px;
  text-align: center;
  color: #ffb8b8;
  font-size: 24px;
  font-weight: 800;
}

@media (max-width: 900px) {
  .summary-top,
  .summary-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .summary-right {
    text-align: left;
  }

  .summary-title {
    font-size: 32px;
  }

  .summary-date,
  .summary-stat {
    font-size: 18px;
  }
}

@media (max-width: 768px) {
  .cartshow-page,
  .unauthorized-page {
    padding: 94px 12px 34px;
  }

  .summary-card {
    padding: 22px 18px;
  }

  .detail-table thead th,
  .detail-table tbody td {
    font-size: 14px;
    padding: 14px 10px;
  }

  .primary-btn,
  .danger-btn {
    width: 100%;
    font-size: 18px;
  }
}
</style>