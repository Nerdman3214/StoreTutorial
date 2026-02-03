const apiBase = window.location.origin;

const els = {
  apiBase: document.getElementById("api-base"),
  lastAction: document.getElementById("last-action"),
  categoryList: document.getElementById("category-list"),
  categoryForm: document.getElementById("category-form"),
  productForm: document.getElementById("product-form"),
  productList: document.getElementById("product-list"),
  productCategory: document.getElementById("product-category"),
  refreshCategories: document.getElementById("refresh-categories"),
  refreshProducts: document.getElementById("refresh-products"),
  categoryTpl: document.getElementById("category-item-template"),
  productTpl: document.getElementById("product-item-template"),
};

els.apiBase.textContent = apiBase;

function setLastAction(text) {
  els.lastAction.textContent = text;
}

async function api(path, options = {}) {
  const res = await fetch(`${apiBase}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${body}`);
  }
  return res.json();
}

function renderEmpty(listEl, message) {
  listEl.innerHTML = `<li class="empty">${message}</li>`;
}

function renderCategories(categories) {
  const list = els.categoryList;
  list.innerHTML = "";
  if (!categories.length) return renderEmpty(list, "No categories yet.");
  const frag = document.createDocumentFragment();
  categories.forEach((c) => {
    const li = els.categoryTpl.content.firstElementChild.cloneNode(true);
    li.querySelector(".primary").textContent = c.name;
    li.querySelector(".secondary").textContent = c.description || "—";
    frag.append(li);
  });
  list.append(frag);
}

function renderCategoryOptions(categories) {
  const select = els.productCategory;
  const current = select.value;
  select.innerHTML = '<option value="">(optional) Category</option>';
  categories.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.name;
    select.append(opt);
  });
  if (current) select.value = current;
}

function renderProducts(products) {
  const list = els.productList;
  list.innerHTML = "";
  if (!products.length) return renderEmpty(list, "No products yet.");
  const frag = document.createDocumentFragment();
  products.forEach((p) => {
    const li = els.productTpl.content.firstElementChild.cloneNode(true);
    li.querySelector(".primary").textContent = `${p.name} · $${Number(p.price).toFixed(2)}`;
    const secondary = [];
    secondary.push(p.description || "—");
    secondary.push(`Stock: ${p.stock}`);
    if (p.sku) secondary.push(`SKU: ${p.sku}`);
    if (p.category_id) secondary.push(`Category ID: ${p.category_id}`);
    li.querySelector(".secondary").textContent = secondary.join(" · ");

    const stockInput = li.querySelector(".stock-input");
    const updateBtn = li.querySelector("button");
    stockInput.value = p.stock;
    updateBtn.addEventListener("click", async () => {
      try {
        const stock = Number(stockInput.value);
        if (stock < 0) return alert("Stock cannot be negative");
        await api(`/products/${p.id}`, {
          method: "PUT",
          body: JSON.stringify({ stock }),
        });
        setLastAction(`Updated stock for ${p.name}`);
        await loadProducts();
      } catch (err) {
        alert(err.message);
      }
    });

    frag.append(li);
  });
  list.append(frag);
}

async function loadCategories() {
  try {
    const data = await api("/categories");
    renderCategories(data);
    renderCategoryOptions(data);
    setLastAction("Loaded categories");
  } catch (err) {
    alert(err.message);
  }
}

async function loadProducts() {
  try {
    const data = await api("/products");
    renderProducts(data);
    setLastAction("Loaded products");
  } catch (err) {
    alert(err.message);
  }
}

els.categoryForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const dto = {
    name: form.name.value.trim(),
    description: form.description.value.trim() || null,
  };
  if (!dto.name) return alert("Name is required");
  try {
    await api("/categories", { method: "POST", body: JSON.stringify(dto) });
    form.reset();
    setLastAction(`Created category: ${dto.name}`);
    await loadCategories();
  } catch (err) {
    alert(err.message);
  }
});

els.productForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const dto = {
    name: form.name.value.trim(),
    description: form.description.value.trim() || null,
    price: Number(form.price.value),
    stock: Number(form.stock.value),
    sku: form.sku.value.trim() || null,
    category_id: form.category_id.value ? Number(form.category_id.value) : null,
  };
  if (!dto.name) return alert("Name is required");
  if (dto.price < 0) return alert("Price must be >= 0");
  if (dto.stock < 0) return alert("Stock must be >= 0");
  try {
    await api("/products", { method: "POST", body: JSON.stringify(dto) });
    form.reset();
    setLastAction(`Created product: ${dto.name}`);
    await Promise.all([loadProducts(), loadCategories()]);
  } catch (err) {
    alert(err.message);
  }
});

els.refreshCategories.addEventListener("click", loadCategories);
els.refreshProducts.addEventListener("click", loadProducts);

// Initial load
loadCategories();
loadProducts();
