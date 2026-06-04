const bagCount = document.querySelector(".bag-count");
const toast = document.querySelector(".toast");
const legacyCount = Number(localStorage.getItem("mare-bag") || 0);
let bagItems = JSON.parse(localStorage.getItem("mare-bag-items") || "[]");

document.body.insertAdjacentHTML("afterbegin", '<div class="page-transition" aria-hidden="true"></div>');
const pageTransition = document.querySelector(".page-transition");
requestAnimationFrame(() => {
  document.body.classList.add("page-ready");
  pageTransition?.classList.add("exit");
  setTimeout(() => pageTransition?.classList.remove("active", "exit"), 720);
});

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link || link.target || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (link.classList.contains("bag")) return;

  const url = new URL(link.href, window.location.href);
  const isSamePageHash = url.pathname === window.location.pathname && url.hash && !url.search;
  const isLocalPage = url.origin === window.location.origin && /\.(html)?$/i.test(url.pathname);
  if (isSamePageHash || !isLocalPage) return;

  event.preventDefault();
  document.body.classList.add("page-leaving");
  pageTransition?.classList.remove("exit");
  pageTransition?.classList.add("active");
  setTimeout(() => {
    window.location.href = url.href;
  }, 560);
});

function saveBag() {
  localStorage.setItem("mare-bag-items", JSON.stringify(bagItems));
  localStorage.setItem("mare-bag", bagItems.length);
  if (bagCount) bagCount.textContent = bagItems.length;
}

function renderBag() {
  const items = document.querySelector(".bag-items");
  const total = document.querySelector(".bag-total");
  const note = document.querySelector(".bag-note");
  if (!items || !total) return;
  items.innerHTML = bagItems.length
    ? bagItems.map((item, index) => `<div class="bag-item">${item.image ? `<img src="${item.image}" alt="">` : ""}<div><strong>${item.name}</strong><span>Size ${item.size}</span><span>${item.price}</span></div><button type="button" data-remove="${index}" aria-label="Remove ${item.name}">Remove</button></div>`).join("")
    : '<p class="bag-empty">Your bag is empty.</p>';
  const totalValue = bagItems.reduce((sum, item) => sum + Number(item.price.replace(/\D/g, "")), 0);
  total.textContent = `LKR ${totalValue.toLocaleString()}`;
  if (note) note.hidden = !(legacyCount > 0 && bagItems.length === 0);
}

document.body.insertAdjacentHTML("beforeend", `
  <div class="bag-overlay" hidden></div>
  <aside class="bag-drawer" aria-hidden="true" aria-label="Shopping bag">
    <header><div><small>Your selection</small><h2>Shopping bag</h2></div><button class="bag-close" type="button" aria-label="Close bag">&times;</button></header>
    <div class="bag-note" hidden>Your earlier bag count did not contain product details. Add your items again to see them here.</div>
    <div class="bag-items"></div>
    <footer><span>Total</span><strong class="bag-total">LKR 0</strong></footer>
  </aside>`);

const drawer = document.querySelector(".bag-drawer");
const overlay = document.querySelector(".bag-overlay");
function toggleBag(open) {
  drawer.classList.toggle("open", open);
  drawer.setAttribute("aria-hidden", String(!open));
  overlay.hidden = !open;
  renderBag();
}

if (bagCount) bagCount.textContent = bagItems.length || legacyCount;
document.querySelector(".bag")?.addEventListener("click", (event) => {
  event.preventDefault();
  toggleBag(true);
});
document.querySelector(".bag-close").addEventListener("click", () => toggleBag(false));
overlay.addEventListener("click", () => toggleBag(false));
document.querySelector(".bag-items").addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  bagItems.splice(Number(button.dataset.remove), 1);
  saveBag();
  renderBag();
});

document.querySelectorAll(".add").forEach((button) => {
  button.addEventListener("click", () => {
    const product = button.closest(".product");
    const size = product.querySelector("select");
    if (size && !size.value) {
      if (!toast) return;
      toast.textContent = "Please choose a size first";
      toast.classList.add("show", "error");
      setTimeout(() => toast.classList.remove("show", "error"), 1800);
      return;
    }
    bagItems.push({
      name: product.querySelector("h3").textContent,
      price: product.querySelector("p").textContent,
      size: size.value,
      image: product.querySelector("img").src
    });
    saveBag();
    if (!toast) return;
    toast.classList.remove("error");
    toast.textContent = `Added size ${size.value} to your bag`;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 1800);
  });
});

function updateCatalogFilters() {
  const gender = document.querySelector('[data-filter-type="gender"]')?.value || "all";
  const wear = document.querySelector('[data-filter-type="wear"]')?.value || "all";
  document.querySelectorAll(".product").forEach((product) => {
    const categories = (product.dataset.category || "").split(/\s+/);
    const matchesGender = gender === "all" || categories.includes(gender);
    const matchesWear = wear === "all" || categories.includes(wear);
    product.classList.toggle("hide", !matchesGender || !matchesWear);
  });
  document.querySelectorAll(".department-heading").forEach((heading) => {
    const grid = heading.nextElementSibling;
    const isEmpty = !grid?.querySelector(".product:not(.hide)");
    heading.classList.toggle("hide", isEmpty);
    grid?.classList.toggle("hide", isEmpty);
  });
}

document.querySelectorAll(".catalog-select").forEach((select) => {
  select.addEventListener("change", updateCatalogFilters);
});

updateCatalogFilters();

const revealItems = document.querySelectorAll(".reveal");
if (revealItems.length) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });
  revealItems.forEach((item) => revealObserver.observe(item));
}

const storyStage = document.querySelector(".story-stage");
const floatingImages = document.querySelectorAll("[data-depth]");
if (storyStage && floatingImages.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const updateStoryMotion = () => {
    const rect = storyStage.getBoundingClientRect();
    const progress = Math.max(-1, Math.min(1, (window.innerHeight / 2 - rect.top) / window.innerHeight));
    floatingImages.forEach((image) => {
      image.style.setProperty("--float", `${progress * Number(image.dataset.depth || 0)}px`);
    });
  };
  updateStoryMotion();
  window.addEventListener("scroll", updateStoryMotion, { passive: true });
}
