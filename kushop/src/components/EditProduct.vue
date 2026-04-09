<template>
  <div class="edit-page">
    <div class="edit-card">
      <div class="top-bar">
        <div>
          <h2 class="mb-1">แก้ไขสินค้า</h2>
          <p class="text-muted mb-0">แก้ไขข้อมูลของสินค้าที่เลือก</p>
        </div>

        <div class="d-flex gap-2 flex-wrap">
          <router-link to="/product">
            <button class="btn btn-secondary">กลับหน้าสินค้า</button>
          </router-link>

          <router-link to="/manage-products">
            <button class="btn btn-dark">จัดการสินค้าทั้งหมด</button>
          </router-link>
        </div>
      </div>

      <div v-if="loading" class="loading-box">
        กำลังโหลดข้อมูลสินค้า...
      </div>

      <form v-else @submit.prevent="updateProduct" class="mt-4">
        <div class="row g-4">
          <div class="col-lg-5">
            <div class="image-panel">
              <img :src="previewImage" class="preview-image" alt="preview" />

              <div class="mt-3">
                <label class="form-label fw-bold">เลือกรูปสินค้าใหม่</label>
                <input
                  type="file"
                  class="form-control"
                  accept="image/*"
                  @change="handleImageChange"
                />
                <small class="text-muted">
                  ถ้าไม่เลือกรูปใหม่ ระบบจะใช้รูปเดิม
                </small>
              </div>
            </div>
          </div>

          <div class="col-lg-7">
            <div class="row g-3">
              <div class="col-12">
                <label class="form-label">ชื่อสินค้า</label>
                <input
                  type="text"
                  class="form-control"
                  v-model="form.pdName"
                  placeholder="กรอกชื่อสินค้า"
                  required
                />
              </div>

              <div class="col-md-6">
                <label class="form-label">ราคา</label>
                <input
                  type="number"
                  class="form-control"
                  v-model="form.pdPrice"
                  placeholder="กรอกราคา"
                  min="0"
                  required
                />
              </div>

              <div class="col-md-6">
                <label class="form-label">แบรนด์</label>
                <select class="form-select" v-model="form.brandId" required>
                  <option value="">-- เลือกแบรนด์ --</option>
                  <option
                    v-for="brand in brands"
                    :key="brand.brandId"
                    :value="brand.brandId"
                  >
                    {{ brand.brandName }}
                  </option>
                </select>
              </div>

              <div class="col-md-6">
                <label class="form-label">ประเภทสินค้า</label>
                <select class="form-select" v-model="form.pdTypeId" required>
                  <option value="">-- เลือกประเภทสินค้า --</option>
                  <option
                    v-for="type in types"
                    :key="type.pdTypeId"
                    :value="type.pdTypeId"
                  >
                    {{ type.pdTypeName }}
                  </option>
                </select>
              </div>

              <div class="col-12">
                <label class="form-label">รายละเอียดสินค้า</label>
                <textarea
                  class="form-control"
                  rows="5"
                  v-model="form.pdRemark"
                  placeholder="กรอกรายละเอียดสินค้า"
                ></textarea>
              </div>

              <div class="col-12">
                <div class="action-bar">
                  <button
                    type="button"
                    class="btn btn-outline-secondary"
                    @click="loadProduct"
                  >
                    โหลดข้อมูลใหม่
                  </button>

                  <button
                    type="submit"
                    class="btn btn-warning"
                    :disabled="saving"
                  >
                    {{ saving ? "กำลังบันทึก..." : "บันทึกการแก้ไข" }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import axios from "axios"
import { computed, onMounted, ref, onBeforeUnmount } from "vue"
import { useRoute, useRouter } from "vue-router"

axios.defaults.withCredentials = true

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const saving = ref(false)

const brands = ref([])
const types = ref([])
const currentImage = ref("")
const selectedImageFile = ref(null)
const previewObjectUrl = ref("")

const productId = computed(() => {
  const id = Number(route.params.id)
  return Number.isNaN(id) ? null : id
})

const form = ref({
  pdName: "",
  pdPrice: "",
  pdRemark: "",
  brandId: "",
  pdTypeId: "",
})

const previewImage = computed(() => {
  if (previewObjectUrl.value) return previewObjectUrl.value
  if (currentImage.value) return currentImage.value
  return "https://via.placeholder.com/500x500?text=No+Image"
})

const handleImageChange = (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  selectedImageFile.value = file

  if (previewObjectUrl.value) {
    URL.revokeObjectURL(previewObjectUrl.value)
  }

  previewObjectUrl.value = URL.createObjectURL(file)
}

const loadBrands = async () => {
  try {
    const res = await axios.get("http://localhost:3000/brands")
    brands.value = res.data
  } catch (err) {
    console.log("loadBrands error:", err)
    brands.value = []
  }
}

const loadTypes = async () => {
  try {
    const res = await axios.get("http://localhost:3000/types")
    types.value = res.data
  } catch (err) {
    console.log("loadTypes error:", err)
    types.value = []
  }
}

const loadProduct = async () => {
  if (!productId.value || productId.value <= 0) {
    alert("ไม่พบรหัสสินค้า")
    router.push("/manage-products")
    return
  }

  loading.value = true

  try {
    const res = await axios.get(`http://localhost:3000/products/${productId.value}`)
    const pd = res.data

    form.value = {
      pdName: pd.pdName ?? "",
      pdPrice: pd.pdPrice ?? "",
      pdRemark: pd.pdRemark ?? "",
      brandId: pd.brandId ?? "",
      pdTypeId: pd.pdTypeId ?? "",
    }

    currentImage.value = pd.image
      ? `http://localhost:3000${pd.image}`
      : `http://localhost:3000/img_pd/${pd.pdId}.jpg`

    selectedImageFile.value = null

    if (previewObjectUrl.value) {
      URL.revokeObjectURL(previewObjectUrl.value)
      previewObjectUrl.value = ""
    }
  } catch (err) {
    console.log("loadProduct error:", err.response?.data || err.message)
    alert("โหลดข้อมูลสินค้าไม่สำเร็จ")
    router.push("/manage-products")
  } finally {
    loading.value = false
  }
}

const updateProduct = async () => {
  if (!productId.value || productId.value <= 0) {
    alert("รหัสสินค้าไม่ถูกต้อง")
    return
  }

  saving.value = true

  try {
    const formData = new FormData()
    formData.append("pdName", form.value.pdName)
    formData.append("pdPrice", form.value.pdPrice)
    formData.append("pdRemark", form.value.pdRemark)
    formData.append("pdTypeId", form.value.pdTypeId)
    formData.append("brandId", form.value.brandId)

    if (selectedImageFile.value) {
      formData.append("image", selectedImageFile.value)
    }

    const res = await axios.put(
      `http://localhost:3000/products/${productId.value}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    )

    console.log("update success:", res.data)
    alert("แก้ไขสินค้าเรียบร้อย")
    router.push("/manage-products")
  } catch (err) {
    console.log("updateProduct error:", err.response?.data || err.message)
    alert("แก้ไขสินค้าไม่สำเร็จ")
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await Promise.all([loadBrands(), loadTypes()])
  await loadProduct()
})

onBeforeUnmount(() => {
  if (previewObjectUrl.value) {
    URL.revokeObjectURL(previewObjectUrl.value)
  }
})
</script>

<style scoped>
.edit-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30px;
}

.edit-card {
  max-width: 1200px;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 18px;
  padding: 28px;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.08);
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.loading-box {
  margin-top: 24px;
  padding: 20px;
  border-radius: 12px;
  background: #f8f9fa;
  text-align: center;
  font-size: 18px;
}

.image-panel {
  background: #fafafa;
  border: 1px solid #e9ecef;
  border-radius: 16px;
  padding: 18px;
}

.preview-image {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border-radius: 14px;
  background: #f0f0f0;
}

.action-bar {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 10px;
}
</style>