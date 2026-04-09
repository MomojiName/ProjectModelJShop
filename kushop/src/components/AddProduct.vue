<script setup>
import { ref, onMounted } from "vue"
import axios from "axios"
import { useRouter } from "vue-router"

const router = useRouter()

const pdName = ref("")
const pdPrice = ref("")
const pdRemark = ref("")
const brandId = ref("")
const pdTypeId = ref("")
const image = ref(null)

const brands = ref([])
const types = ref([])

const handleFile = (e) => {
  image.value = e.target.files[0]
}

const loadData = async () => {
  const b = await axios.get("http://localhost:3000/brands")
  const t = await axios.get("http://localhost:3000/types")

  brands.value = b.data
  types.value = t.data
}

const addProduct = async () => {
  const formData = new FormData()

  formData.append("pdName", pdName.value)
  formData.append("pdPrice", pdPrice.value)
  formData.append("pdRemark", pdRemark.value)
  formData.append("brandId", brandId.value)
  formData.append("pdTypeId", pdTypeId.value)
  formData.append("image", image.value)

  try {
    await axios.post("http://localhost:3000/products", formData)

    alert("เพิ่มสินค้าเรียบร้อย 🔥")
    router.push("/product")

  } catch (err) {
    console.log(err.response?.data)
    alert("เพิ่มสินค้าไม่สำเร็จ")
  }
}

onMounted(loadData)
</script>

<template>
  <div class="page">
    <div class="box">

      <h2>เพิ่มสินค้า</h2>

      <input v-model="pdName" placeholder="ชื่อสินค้า" class="form-control mb-2" />
      <input v-model="pdPrice" type="number" placeholder="ราคา" class="form-control mb-2" />

      <textarea v-model="pdRemark" placeholder="รายละเอียด" class="form-control mb-2"></textarea>

      <!-- 🔥 brand -->
      <select v-model="brandId" class="form-control mb-2">
        <option value="">เลือกแบรนด์</option>
        <option v-for="b in brands" :key="b.brandId" :value="b.brandId">
          {{ b.brandName }}
        </option>
      </select>

      <!-- 🔥 type -->
      <select v-model="pdTypeId" class="form-control mb-2">
        <option value="">เลือกประเภท</option>
        <option v-for="t in types" :key="t.pdTypeId" :value="t.pdTypeId">
          {{ t.pdTypeName }}
        </option>
      </select>

      <!-- 🔥 upload -->
      <input type="file" @change="handleFile" class="form-control mb-3" />

      <button class="btn btn-success w-100" @click="addProduct">
        เพิ่มสินค้า
      </button>

    </div>
  </div>
</template>