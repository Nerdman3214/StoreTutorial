export {};

const apiBase = window.location.origin;

type Category = {
  id: number;
  name: string;
  description: string | null;
  created_at?: string;
  updated_at?: string;
};

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number | string;
  stock: number;
  sku: string | null;
  category_id: number | null;
  created_at?: string;
  updated_at?: string;
};

const els = {
  apiBase: document.getElementById("api-base")!,
  lastAction: document.getElementById("last-action")!,
  categoryList: document.getElementById("category-list") as HTMLUListElement | null,
  categoryForm: document.getElementById("category-form") as HTMLFormElement | null,
  productForm: document.getElementById("product-form") as HTMLFormElement | null,
  productList: document.getElementById("product-list") as HTMLUListElement | null,
  productCategory: document.getElementById("product-category") as HTMLSelectElement | null,
  refreshCategories: document.getElementById("refresh-categories") as HTMLButtonElement | null,
  refreshProducts: document.getElementById("refresh-products") as HTMLButtonElement | null,
  categoryTpl: document.getElementById("category-item-template") as HTMLTemplateElement | null,
  productTpl: document.getElementById("product-item-template") as HTMLTemplateElement | null,
};

els.apiBase.textContent = apiBase;

function setLastAction(text: string) {
  els.lastAction.textContent = text;
}

async function api(path: string, options: RequestInit = {}) {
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

function renderEmpty(listEl: HTMLElement, message: string) {
  listEl.innerHTML = `<li class="empty">${message}</li>`;
}

function renderCategories(categories: Category[]) {
  const list = els.categoryList;
  if (!list || !els.categoryTpl) return;
  list.innerHTML = "";
  if (!categories.length) return renderEmpty(list, "No categories yet.");
  const frag = document.createDocumentFragment();
  categories.forEach((c) => {
    const li = els.categoryTpl!.content.firstElementChild!.cloneNode(true) as HTMLElement;
    (li.querySelector(".primary") as HTMLElement).textContent = c.name;
    (li.querySelector(".secondary") as HTMLElement).textContent = c.description || "—";
    frag.append(li);
  });
  list.append(frag);
}

function renderCategoryOptions(categories: Category[]) {
  const select = els.productCategory;
  if (!select) return;
  const current = select.value;
  select.innerHTML = '<option value="">(optional) Category</option>';
  categories.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = String(c.id);
    opt.textContent = c.name;
    select.append(opt);
  });
  if (current) select.value = current;
}

function renderProducts(products: Product[]) {
  const list = els.productList;
  if (!list || !els.productTpl) return;
  list.innerHTML = "";
  if (!products.length) return renderEmpty(list, "No products yet.");
  const frag = document.createDocumentFragment();
  products.forEach((p) => {
    const li = els.productTpl!.content.firstElementChild!.cloneNode(true) as HTMLElement;
    (li.querySelector(".primary") as HTMLElement).textContent = `${p.name} · $${Number(p.price).toFixed(2)}`;
    const secondary: string[] = [];
    secondary.push(p.description || "—");
    secondary.push(`Stock: ${p.stock}`);
    if (p.sku) secondary.push(`SKU: ${p.sku}`);
    if (p.category_id) secondary.push(`Category ID: ${p.category_id}`);
    (li.querySelector(".secondary") as HTMLElement).textContent = secondary.join(" · ");

    const stockInput = li.querySelector(".stock-input") as HTMLInputElement;
    const updateBtn = li.querySelector("button") as HTMLButtonElement;
    stockInput.value = String(p.stock);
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
      } catch (err: any) {
        alert(err.message);
      }
    });

    frag.append(li);
  });
  list.append(frag);
}

async function loadCategories() {
  try {
    const data = (await api("/categories")) as Category[];
    renderCategories(data);
    renderCategoryOptions(data);
    setLastAction("Loaded categories");
  } catch (err: any) {
    alert(err.message);
  }
}

async function loadProducts() {
  try {
    const data = (await api("/products")) as Product[];
    renderProducts(data);
    setLastAction("Loaded products");
  } catch (err: any) {
    alert(err.message);
  }
}

els.categoryForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target as HTMLFormElement & {
    name: HTMLInputElement;
    description: HTMLInputElement;
  };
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
  } catch (err: any) {
    alert(err.message);
  }
});

els.productForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target as HTMLFormElement & {
    name: HTMLInputElement;
    description: HTMLInputElement;
    price: HTMLInputElement;
    stock: HTMLInputElement;
    sku: HTMLInputElement;
    category_id: HTMLSelectElement;
  };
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
  } catch (err: any) {
    alert(err.message);
  }
});

els.refreshCategories?.addEventListener("click", loadCategories);
els.refreshProducts?.addEventListener("click", loadProducts);

loadCategories();
loadProducts();
