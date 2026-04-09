<template>
  <div class="page-bg">
    <div class="page-noise"></div>

    <div class="page-shell">
      <!-- HERO -->
      <section class="hero-panel">
        <div class="hero-content">
          <div class="hero-chip">MODEL J SHOP ・ PRODUCT COLLECTION</div>
          <h1 class="hero-title">สินค้า</h1>
          <p class="hero-subtitle">
            รวมฟิกเกอร์ โมเดล Gunpla อุปกรณ์ทำสี และของสะสมสไตล์ญี่ปุ่น
          </p>

          <div v-if="activeCategoryLabel" class="active-category">
            หมวดที่เลือก: <span>{{ activeCategoryLabel }}</span>
          </div>
        </div>

        <div class="hero-actions" v-if="isAdmin">
          <router-link to="/add-product" class="admin-link">
            <button class="admin-btn add-btn">+ เพิ่มสินค้า</button>
          </router-link>

          <router-link to="/manage-products" class="admin-link">
            <button class="admin-btn manage-btn">จัดการสินค้าทั้งหมด</button>
          </router-link>
        </div>
      </section>

      <!-- SEARCH -->
      <section class="filter-panel">
        <div class="panel-head">
          <h2>ค้นหาสินค้า</h2>
          <p>ค้นหาด้วยชื่อสินค้า แบรนด์ ประเภท ช่วงราคา และการเรียงลำดับ</p>
        </div>

        <form @submit.prevent="searchProduct()" class="filter-form">
          <div class="filter-grid">
            <div class="field">
              <label>แบรนด์</label>
              <select class="form-select custom-input custom-select" v-model="selectedBrand">
                <option value="">-- ทั้งหมด --</option>
                <option v-for="b in brands" :key="b.brandId" :value="b.brandId">
                  {{ b.brandName }}
                </option>
              </select>
            </div>

            <div class="field">
              <label>ประเภท</label>
              <select class="form-select custom-input custom-select" v-model="selectedType">
                <option value="">-- ทั้งหมด --</option>
                <option v-for="t in types" :key="t.pdTypeId" :value="t.pdTypeId">
                  {{ t.pdTypeName }}
                </option>
              </select>
            </div>

            <div class="field search-field">
              <label>ชื่อสินค้า</label>
              <input
                type="text"
                class="form-control custom-input"
                placeholder="ค้นหาสินค้า..."
                v-model="stext"
              />
            </div>

            <div class="field">
              <label>ราคาเริ่มต้น</label>
              <input
                type="number"
                class="form-control custom-input"
                v-model="priceMin"
                placeholder="ต่ำสุด"
              />
            </div>

            <div class="field">
              <label>ราคาสูงสุด</label>
              <input
                type="number"
                class="form-control custom-input"
                v-model="priceMax"
                placeholder="สูงสุด"
              />
            </div>

            <div class="field">
              <label>เรียงสินค้า</label>
              <select class="form-select custom-input custom-select" v-model="sortBy">
                <option value="">-- เลือก --</option>
                <option value="asc">ราคาน้อย → มาก</option>
                <option value="desc">ราคามาก → น้อย</option>
              </select>
            </div>
          </div>

          <div class="filter-actions">
            <button class="search-btn" type="submit">ค้นหา</button>
            <button type="button" class="reset-btn" @click="resetSearch">
              รีเซ็ต
            </button>
          </div>
        </form>
      </section>

      <!-- EMPTY -->
      <div v-if="products.length === 0" class="empty-box">
        ไม่พบสินค้าที่ตรงกับเงื่อนไข
      </div>

      <!-- PRODUCTS -->
      <section class="product-grid">
        <article
          v-for="pd in products"
          :key="pd.pdId"
          class="product-card"
        >
          <router-link :to="`/product/${pd.pdId}`" class="product-link">
            <div class="image-wrap">
              <img
                :src="getProductImage(pd)"
                class="card-img-top"
                alt="product"
              />
            </div>

            <div class="card-body">
              <h5 class="product-name">{{ pd.pdName }}</h5>
              <p class="product-price">฿ {{ formatPrice(pd.pdPrice) }}</p>
            </div>
          </router-link>

          <div class="card-footer-actions">
            <button class="buy-btn" @click.stop="addToCart(pd)">
              สั่งซื้อ
            </button>

            <div v-if="isAdmin" class="admin-mini-actions">
              <router-link :to="`/edit-product/${Number(pd.pdId)}`">
                <button class="edit-btn">แก้ไข</button>
              </router-link>

              <button
                class="delete-btn"
                @click.stop="deleteProduct(pd.pdId)"
              >
                ลบ
              </button>
            </div>
          </div>
        </article>
      </section>
    </div>
  </div>
</template>

<script setup>
import axios from "axios"
import { onMounted, ref, computed, watch } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useAuthStore } from "@/stores/authStore"
import { useCartStore } from "@/stores/cartStore"

axios.defaults.withCredentials = true

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const cartStore = useCartStore()

const isAdmin = computed(() => authStore.member?.role === "admin")

const brands = ref([])
const types = ref([])

const selectedBrand = ref("")
const selectedType = ref("")

const products = ref([])
const allProducts = ref([])

const stext = ref("")
const priceMin = ref("")
const priceMax = ref("")
const sortBy = ref("")

const login = ref(false)
const memEmail = ref(null)
const cartId = ref(null)

const categoryTypeMap = {
  figure: "Figure",
  gunpla: "GunPla",
  anime: "Anime",
  limited: "Limited",
  tools: "ModelTools",
  parts: "SpareParts",
  paint: "Pant&Decal",
  care: "Care",
}

const activeCategory = computed(() =>
  String(route.query.category || "").toLowerCase()
)

const activeCategoryLabel = computed(() => {
  return activeCategory.value ? activeCategory.value.toUpperCase() : ""
})

const getProductImage = (pd) => {
  if (pd.image) {
    return `http://localhost:3000${pd.image}`
  }
  return `http://localhost:3000/img_pd/${pd.pdId}.jpg`
}

const syncTypeFromCategory = () => {
  if (!activeCategory.value || types.value.length === 0) return

  const targetTypeName = categoryTypeMap[activeCategory.value]
  if (!targetTypeName) return

  const foundType = types.value.find(
    (t) => String(t.pdTypeName).toLowerCase() === targetTypeName.toLowerCase()
  )

  if (foundType) {
    selectedType.value = String(foundType.pdTypeId)
  }
}

watch(
  [stext, priceMin, priceMax, selectedBrand, selectedType, sortBy, activeCategory],
  () => {
    searchProduct()
  }
)

watch(
  () => route.query.category,
  () => {
    syncTypeFromCategory()
    searchProduct()
  }
)

watch(selectedType, (newValue, oldValue) => {
  if (oldValue && !newValue && activeCategory.value) {
    router.replace({ path: "/product" })
  }
})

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

const resetSearch = () => {
  stext.value = ""
  priceMin.value = ""
  priceMax.value = ""
  selectedBrand.value = ""
  selectedType.value = ""
  sortBy.value = ""

  if (activeCategory.value) {
    router.replace({ path: "/product" })
    return
  }

  searchProduct()
}

const loadProducts = async () => {
  try {
    const res = await axios.get("http://localhost:3000/products")
    allProducts.value = res.data
    searchProduct()
  } catch (err) {
    console.log(err)
    products.value = []
    allProducts.value = []
  }
}

const loadBrands = async () => {
  try {
    const res = await axios.get("http://localhost:3000/brands")
    brands.value = res.data
  } catch (err) {
    console.log(err)
  }
}

const loadTypes = async () => {
  try {
    const res = await axios.get("http://localhost:3000/types")
    types.value = res.data
    syncTypeFromCategory()
  } catch (err) {
    console.log(err)
  }
}

const searchProduct = () => {
  let filtered = [...allProducts.value]

  if (stext.value) {
    filtered = filtered.filter((p) =>
      String(p.pdName || "").toLowerCase().includes(stext.value.toLowerCase())
    )
  }

  if (priceMin.value) {
    filtered = filtered.filter(
      (p) => Number(p.pdPrice) >= Number(priceMin.value)
    )
  }

  if (priceMax.value) {
    filtered = filtered.filter(
      (p) => Number(p.pdPrice) <= Number(priceMax.value)
    )
  }

  if (selectedBrand.value) {
    filtered = filtered.filter(
      (p) => Number(p.brandId) === Number(selectedBrand.value)
    )
  }

  if (selectedType.value) {
    filtered = filtered.filter(
      (p) => Number(p.pdTypeId) === Number(selectedType.value)
    )
  }

  if (sortBy.value === "asc") {
    filtered.sort((a, b) => Number(a.pdPrice) - Number(b.pdPrice))
  } else if (sortBy.value === "desc") {
    filtered.sort((a, b) => Number(b.pdPrice) - Number(a.pdPrice))
  }

  products.value = filtered
}

const formatPrice = (price) => {
  if (!price) return "0"
  return new Intl.NumberFormat().format(Number(price))
}

const getMember = async () => {
  try {
    const res = await axios.get("http://localhost:3000/members/detail")
    login.value = res.data.login
    memEmail.value = res.data.memEmail
  } catch (err) {
    console.log(err.message)
  }
}

const chkCart = async () => {
  try {
    const response = await axios.post(
      "http://localhost:3000/carts/chkcart",
      { cusId: memEmail.value }
    )

    cartId.value = response.data.cartId
    return cartId.value
  } catch (err) {
    console.log(err)
    return null
  }
}

const addCart = async () => {
  try {
    const response = await axios.post(
      "http://localhost:3000/carts/addcart",
      { cusId: memEmail.value }
    )

    if (response.data.cartOK) {
      cartId.value = response.data.messageAddCart
      return cartId.value
    } else {
      alert(response.data.messageAddCart)
      return null
    }
  } catch (err) {
    console.log(err)
    return null
  }
}

const addCartDtl = async (pd) => {
  try {
    const response = await axios.post(
      "http://localhost:3000/carts/addcartdtl",
      {
        cartId: cartId.value,
        pdId: pd.pdId,
        pdPrice: pd.pdPrice,
      }
    )

    if (response.data.cartDtlOK) {
      cartStore.setId(cartId.value)
      cartStore.updateQty()
      return true
    } else {
      alert(response.data.messageAddCartDtl)
      return false
    }
  } catch (err) {
    console.log(err)
    return false
  }
}

const ensureCart = async () => {
  let currentCartId = await chkCart()

  if (!currentCartId) {
    currentCartId = await addCart()
  }

  return currentCartId
}

const addToCart = async (pd) => {
  await getMember()

  if (!login.value) {
    alert("ยังไม่ได้ Login")
    return
  }

  const currentCartId = await ensureCart()

  if (!currentCartId) {
    alert("ไม่สามารถสร้างตะกร้าได้")
    return
  }

  const ok = await addCartDtl(pd)

  if (ok) {
    alert("เพิ่มสินค้าแล้ว")
  }
}

onMounted(() => {
  loadProducts()
  loadBrands()
  loadTypes()
})
</script>

<style scoped>

.page-bg {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  padding: 34px 20px 76px;
  background:
    linear-gradient(rgba(10, 10, 18, 0.72), rgba(8, 8, 16, 0.90)),
    url("/image/japan-wallpaper.gif") center/cover no-repeat fixed;
}

.page-bg::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 16% 18%, rgba(255, 77, 109, 0.18), transparent 28%),
    radial-gradient(circle at 84% 16%, rgba(0, 229, 255, 0.15), transparent 25%),
    radial-gradient(circle at 50% 94%, rgba(255, 170, 0, 0.12), transparent 30%);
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

.page-shell {
  position: relative;
  z-index: 1;
  width: min(1920px, calc(100vw - 32px));
  margin: 0 auto;
}

.hero-panel,
.filter-panel {
  border-radius: 32px;
  padding: 30px 32px;
  backdrop-filter: blur(18px);
  background: linear-gradient(180deg, rgba(10, 14, 28, 0.96), rgba(8, 11, 22, 0.90));
  border: 1px solid rgba(255,255,255,0.08);
  box-shadow:
    0 18px 55px rgba(0,0,0,0.38),
    0 0 36px rgba(0,255,213,0.08);
}

.hero-panel {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  margin-bottom: 26px;
  position: relative;
  overflow: hidden;
  min-height: 190px;
}

.hero-panel::before,
.filter-panel::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background:
    radial-gradient(circle at top, rgba(255,255,255,0.05), transparent 32%),
    radial-gradient(circle at bottom right, rgba(0,255,213,0.08), transparent 28%);
  pointer-events: none;
}

.hero-chip {
  display: inline-block;
  margin-bottom: 16px;
  padding: 10px 16px;
  border-radius: 999px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.09);
  color: #ffe8c8;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 1px;
}

.hero-title {
  margin: 0;
  color: #ffffff;
  font-size: 56px;
  font-weight: 900;
  text-shadow: 0 4px 16px rgba(0,0,0,0.35);
}

.hero-subtitle {
  margin: 12px 0 0;
  color: #b6c2d0;
  font-size: 17px;
  line-height: 1.6;
  max-width: 880px;
}

.active-category {
  margin-top: 18px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 16px;
  background: rgba(255,255,255,0.06);
  color: #d9e7f6;
  border: 1px solid rgba(255,255,255,0.08);
  font-size: 15px;
}

.active-category span {
  color: #7ef7ff;
  font-weight: 800;
}

.hero-actions {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}

.admin-link {
  text-decoration: none;
}

.admin-btn {
  min-height: 64px;
  padding: 0 26px;
  border: none;
  border-radius: 18px;
  font-weight: 800;
  font-size: 22px;
  cursor: pointer;
  transition: 0.28s ease;
}

.admin-btn:hover {
  transform: translateY(-2px);
}

.add-btn {
  color: #ffffff;
  background: linear-gradient(145deg, #1fd38a, #0ca86d);
  box-shadow: 0 14px 28px rgba(20, 170, 110, 0.24);
}

.manage-btn {
  color: #ffffff;
  background: linear-gradient(145deg, #28dcff, #007bff);
  box-shadow: 0 14px 28px rgba(0, 140, 255, 0.24);
}

.filter-panel {
  margin-bottom: 34px;
  position: relative;
  overflow: hidden;
}

.panel-head {
  margin-bottom: 24px;
}

.panel-head h2 {
  margin: 0 0 8px;
  color: #ffffff;
  font-size: 40px;
  font-weight: 900;
}

.panel-head p {
  margin: 0;
  color: #aeb9c8;
  font-size: 16px;
}

.filter-grid {
  display: grid;
  grid-template-columns: 1.15fr 1.15fr 2fr 1fr 1fr 1.05fr;
  gap: 18px;
}

.field {
  display: flex;
  flex-direction: column;
}

.field label {
  margin-bottom: 10px;
  color: #fff2df;
  font-weight: 700;
  font-size: 16px;
}

.custom-input {
  min-height: 64px;
  border-radius: 18px;
  border: 1px solid rgba(255,255,255,0.10);
  outline: none;
  background: rgba(255,255,255,0.07);
  color: #ffffff;
  font-size: 20px;
  box-sizing: border-box;
  transition: 0.25s ease;
  padding: 0 18px;
}

.custom-input:focus {
  border-color: rgba(0,255,213,0.55);
  box-shadow:
    0 0 0 4px rgba(0,255,213,0.08),
    0 0 14px rgba(0,255,213,0.12);
  background: rgba(255,255,255,0.08);
  color: #fff;
}

.custom-input::placeholder {
  color: #aeb9c8;
}

.custom-select {
  color: #ffffff;
}

.custom-select option,
.custom-select option:checked,
.custom-select option:hover,
.custom-select option:focus {
  color: #111111 !important;
  background: #ffffff !important;
}

.form-select.custom-input {
  padding-right: 42px;
}

.filter-actions {
  margin-top: 24px;
  display: flex;
  gap: 14px;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.search-btn,
.reset-btn {
  min-height: 60px;
  padding: 0 28px;
  border: none;
  border-radius: 18px;
  font-weight: 800;
  font-size: 22px;
  cursor: pointer;
  transition: 0.28s ease;
}

.search-btn {
  color: #0a1220;
  background: linear-gradient(145deg, #ffb100, #ff6a00);
  box-shadow: 0 14px 28px rgba(255, 123, 0, 0.24);
}

.reset-btn {
  color: #ffffff;
  background: linear-gradient(145deg, rgba(42, 45, 60, 0.96), rgba(23, 26, 39, 0.96));
  box-shadow: inset 0 0 0 1px rgba(255,255,255,0.05);
}

.search-btn:hover,
.reset-btn:hover {
  transform: translateY(-2px);
}

.empty-box {
  margin-bottom: 24px;
  padding: 22px;
  border-radius: 24px;
  text-align: center;
  color: #dbe6f2;
  font-size: 18px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.08);
  backdrop-filter: blur(12px);
}

/* ===== PRODUCT ใหญ่ขึ้นกว่าเดิม ===== */
.product-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 26px;
}

.product-card {
  position: relative;
  width: 100%;
  min-height: 790px;
  cursor: pointer;
  transition: 0.3s;
  overflow: hidden;
  border-radius: 34px;
  border: 1px solid rgba(255,255,255,0.08);
  background: linear-gradient(180deg, rgba(10, 14, 28, 0.96), rgba(8, 11, 22, 0.90));
  box-shadow:
    0 18px 40px rgba(0,0,0,0.35),
    0 0 28px rgba(0,255,213,0.05);
}

.product-card::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at top, rgba(255,255,255,0.05), transparent 32%),
    radial-gradient(circle at bottom right, rgba(0,255,213,0.08), transparent 28%);
  pointer-events: none;
}

.product-card:hover {
  transform: translateY(-6px);
  box-shadow:
    0 22px 48px rgba(0,0,0,0.42),
    0 0 30px rgba(0,255,213,0.10);
}

.product-link {
  text-decoration: none;
  color: inherit;
  display: block;
}

.image-wrap {
  padding: 14px 14px 0;
}

.card-img-top {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border-radius: 26px;
  background: rgba(255,255,255,0.04);
}

.card-body {
  padding: 18px 20px 12px;
  text-align: center;
}

.product-name {
  font-size: 20px;
  font-weight: 800;
  margin-bottom: 14px;
  color: #ffffff;
  line-height: 1.38;
  min-height: 120px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-price {
  font-size: 32px;
  font-weight: 900;
  margin-bottom: 0;
  color: #ffcf70;
  line-height: 1.2;
}

.card-footer-actions {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 0 20px 24px;
}

.buy-btn,
.edit-btn,
.delete-btn {
  border: none;
  border-radius: 18px;
  font-weight: 800;
  cursor: pointer;
  transition: 0.25s ease;
}

.buy-btn {
  min-height: 72px;
  font-size: 28px;
  color: #ffffff;
  background: linear-gradient(145deg, #23252f, #11151f);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,0.05);
}

.buy-btn:hover,
.edit-btn:hover,
.delete-btn:hover {
  transform: translateY(-2px);
}

.admin-mini-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.edit-btn {
  width: 100%;
  min-height: 52px;
  font-size: 18px;
  color: #111;
  background: linear-gradient(145deg, #ffd04f, #ffb300);
}

.delete-btn {
  width: 100%;
  min-height: 52px;
  font-size: 18px;
  color: white;
  background: linear-gradient(145deg, #ff6d6d, #ff3b3b);
}

@media (max-width: 1700px) {
  .page-shell {
    width: min(1640px, calc(100vw - 28px));
  }

  .product-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .product-card {
    min-height: 760px;
  }
}

@media (max-width: 1350px) {
  .filter-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .product-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .hero-title {
    font-size: 48px;
  }

  .product-card {
    min-height: 710px;
  }
}

@media (max-width: 980px) {
  .hero-panel {
    flex-direction: column;
    align-items: flex-start;
  }

  .filter-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .product-name {
    font-size: 24px;
    min-height: 100px;
  }

  .product-price {
    font-size: 34px;
  }

  .product-card {
    min-height: 650px;
  }
}

@media (max-width: 680px) {
  .page-bg {
    padding: 24px 14px 34px;
  }

  .page-shell {
    width: min(100%, calc(100vw - 20px));
  }

  .hero-panel,
  .filter-panel {
    padding: 22px 18px;
  }

  .hero-title {
    font-size: 36px;
  }

  .panel-head h2 {
    font-size: 30px;
  }

  .filter-grid {
    grid-template-columns: 1fr;
  }

  .filter-actions {
    justify-content: stretch;
  }

  .search-btn,
  .reset-btn {
    width: 100%;
  }

  .product-grid {
    grid-template-columns: 1fr;
  }

  .product-card {
    min-height: auto;
  }

  .product-name {
    font-size: 22px;
    min-height: auto;
  }

  .product-price {
    font-size: 30px;
  }

  .buy-btn {
    font-size: 22px;
    min-height: 62px;
  }

  .custom-input {
    font-size: 18px;
  }
}
</style>