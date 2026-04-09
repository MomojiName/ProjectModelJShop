<template>
  <div class="manage-page">
    <div class="manage-header">
      <div>
        <h2 class="mb-1">จัดการสินค้าทั้งหมด</h2>
        <p class="text-muted mb-0">เลือกสินค้าเพื่อแก้ไขหรือลบ</p>
      </div>

      <div class="d-flex gap-2 flex-wrap">
        <router-link to="/product">
          <button class="btn btn-secondary">กลับหน้าสินค้า</button>
        </router-link>

        <router-link to="/add-product">
          <button class="btn btn-success">+ เพิ่มสินค้า</button>
        </router-link>
      </div>
    </div>

    <div class="table-box mt-4">
      <table class="table table-bordered align-middle mb-0">
        <thead class="table-dark">
          <tr>
            <th style="width: 90px;">รูป</th>
            <th>ชื่อสินค้า</th>
            <th style="width: 180px;">ราคา</th>
            <th style="width: 260px;" class="text-center">จัดการ</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="pd in products" :key="pd.pdId">
            <td>
              <img :src="getProductImage(pd)" class="thumb" alt="product" />
            </td>

            <td>{{ pd.pdName }}</td>

            <td>฿ {{ formatPrice(pd.pdPrice) }}</td>

            <td class="text-center">
              <div class="d-flex justify-content-center gap-2 flex-wrap">
                <router-link :to="`/edit-product/${Number(pd.pdId)}`">
                <button class="btn btn-warning btn-sm">แก้ไข</button>
                </router-link>

                <button
                  class="btn btn-danger btn-sm"
                  @click="deleteProduct(pd.pdId)"
                >
                  ลบ
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="products.length === 0">
            <td colspan="4" class="text-center py-4 text-muted">
              ไม่พบข้อมูลสินค้า
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import axios from "axios"
import { onMounted, ref } from "vue"

axios.defaults.withCredentials = true

const products = ref([])

const getProductImage = (pd) => {
  if (pd.image) {
    return `http://localhost:3000${pd.image}`
  }
  return `http://localhost:3000/img_pd/${pd.pdId}.jpg`
}

const loadProducts = async () => {
  try {
    const res = await axios.get("http://localhost:3000/products")
    products.value = res.data
  } catch (err) {
    console.log(err)
    products.value = []
  }
}

const deleteProduct = async (pdId) => {
  if (!confirm("ยืนยันลบสินค้านี้ ?")) return

  try {
    await axios.delete(`http://localhost:3000/products/${pdId}`)
    alert("ลบสินค้าเรียบร้อย")
    await loadProducts()
  } catch (err) {
    console.log(err)
    alert("ลบสินค้าไม่สำเร็จ")
  }
}

const formatPrice = (price) => {
  if (!price) return "0"
  return new Intl.NumberFormat().format(Number(price))
}

onMounted(() => {
  loadProducts()
})
</script>

<style scoped>
.manage-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30px;
}

.manage-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.table-box {
  background: #ffffff;
  border-radius: 16px;
  padding: 18px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  overflow-x: auto;
}

.thumb {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 10px;
}
</style>