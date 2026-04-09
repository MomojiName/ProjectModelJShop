<template>
  <!-- ===== PRODUCT ===== -->
  <section class="section product-section">
    <div class="section-header product-header">
      <h2 class="section-title">- PRODUCT -</h2>
    </div>

    <div class="grid">
      <div
        v-for="item in products"
        :key="item.key"
        class="category-card"
        :style="{ backgroundImage: `url(${item.bg})` }"
        @click="goProduct(item.key)"
      >
        <div class="overlay"></div>
        <span class="label">{{ item.name }}</span>
        <span class="kanji">{{ item.kanji }}</span>
      </div>
    </div>
  </section>

  <!-- ===== ACCESSORIES ===== -->
  <section class="section accessory-section">
    <div class="section-header accessory-header">
      <h2 class="section-title">- ACCESSORIES -</h2>
    </div>

    <div class="grid">
      <div
        v-for="item in accessories"
        :key="item.key"
        class="category-card dark"
        :style="{ backgroundImage: `url(${item.bg})` }"
        @click="goProduct(item.key)"
      >
        <div class="overlay"></div>
        <span class="label">{{ item.name }}</span>
        <span class="kanji">{{ item.kanji }}</span>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from "vue-router"
import { onMounted } from "vue"

const router = useRouter()

const goProduct = (category) => {
  router.push({ path: "/product", query: { category } })
}

const products = [
  { key: "figure", name: "FIGURE", kanji: "模型", bg: "/image/IMG_5545.jpg" },
  { key: "gunpla", name: "GUNPLA", kanji: "鋼", bg: "/image/maxresdefault.jpg" },
  { key: "anime", name: "ANIME", kanji: "浮", bg: "/image/anime2-8d76b218-4fe2-4f92-8ed5-45815088dfde.jpeg" },
  { key: "limited", name: "LIMITED", kanji: "限定", bg: "/image/figuregg.PNG" }
]

const accessories = [
  { key: "tools", name: "MODEL TOOLS", kanji: "道具", bg: "/image/IMG_5546.jpg" },
  { key: "parts", name: "SPARE PARTS", kanji: "部品", bg: "/image/IMG_5547.jpg" },
  { key: "paint", name: "PAINT & DECAL", kanji: "彩", bg: "/image/IMG_5548.jpg" },
  { key: "care", name: "CARE", kanji: "保守", bg: "/image/IMG_5549.jpg" }
]

onMounted(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("show")
        }
      })
    },
    { threshold: 0.2 }
  )

  document.querySelectorAll(".section").forEach((s) => observer.observe(s))
})
</script>

<style scoped>
.section {
  padding: 115px 50px 50px;
  text-align: center;
  opacity: 0;
  transform: translateY(40px);
  transition: 0.8s ease;
}

.section.show {
  opacity: 1;
  transform: translateY(0);
}

.section-header {
  padding: 60px 0;
  margin-bottom: 60px;
  background-size: cover;
  background-position: center;
}

.section-title {
  font-family: "Orbitron", sans-serif;
  color: #fff;
  letter-spacing: 4px;
}

.product-section {
  background:
    linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.75)),
    url("/image/1354199.jpeg") center/cover;
}

.product-header {
  background:
    linear-gradient(rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.65)),
    url("/img/header/product-header.jpg") center/cover;
}

.accessory-section {
  background:
    linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.85)),
    url("/image/1354199.jpeg") center/cover;
}

.accessory-header {
  background:
    linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)),
    url("/img/header/accessory-header.jpg") center/cover;
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 30px;
}

.category-card {
  height: 230px;
  position: relative;
  background-size: cover;
  background-position: center;
  cursor: pointer;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.25);
  transition: 0.4s;
}

.category-card::before {
  content: "";
  position: absolute;
  inset: 0;
  background: inherit;
  filter: blur(6px) brightness(0.6);
  transform: scale(1.1);
}

.overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.9), transparent);
  opacity: 0;
  transition: 0.4s;
}

.label {
  position: absolute;
  bottom: 18px;
  left: 18px;
  font-family: "Orbitron", sans-serif;
  letter-spacing: 2px;
  color: #fff;
  z-index: 2;
}

.kanji {
  position: absolute;
  top: 15px;
  right: 15px;
  font-size: 3rem;
  color: rgba(255, 255, 255, 0.15);
  opacity: 0;
  transition: 0.4s;
}

.category-card:hover .overlay,
.category-card:hover .kanji {
  opacity: 1;
}

.category-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 0 20px rgba(255, 80, 80, 0.45);
}

.dark:hover {
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.4);
}

@media (max-width: 1200px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .section {
    padding: 90px 20px 30px;
  }

  .grid {
    grid-template-columns: repeat(1, 1fr);
    gap: 20px;
  }

  .category-card {
    height: 200px;
  }
}
</style>