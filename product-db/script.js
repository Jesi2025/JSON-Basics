let products = [];
let filteredProducts = [];
let currentPage = 1;
let itemsPerPage = 10;
let selectedItems = new Set();

// Load JSON
fetch("products.json")
  .then(res => res.json())
  .then(data => {
    products = data;
    filteredProducts = products;
    render();
  });

// Render everything
function render() {
  renderStats();
  renderProducts();
  renderPagination();
}

// Statistics
function renderStats() {
  const categories = new Set(filteredProducts.map(p => p.category));
  document.getElementById("stats").innerHTML =
    `Total Products: ${filteredProducts.length} | Categories: ${categories.size}`;
}

// Product List
function renderProducts() {
  let start = (currentPage - 1) * itemsPerPage;
  let end = start + itemsPerPage;
  let pageItems = filteredProducts.slice(start, end);

  let html = "";
  pageItems.forEach(p => {
    html += `
      <div class="product">
        <div>
          <input type="checkbox" onchange="toggleSelect(${p.id})">
          <strong>${p.name}</strong> - ${p.category} - ₹${p.price}
        </div>
        <div>⭐ ${p.rating}</div>
      </div>
    `;
  });

  document.getElementById("productList").innerHTML = html;
}

// Pagination
function renderPagination() {
  let totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  let html = "";

  for (let i = 1; i <= totalPages; i++) {
    html += `<button onclick="goToPage(${i})">${i}</button>`;
  }

  document.getElementById("pagination").innerHTML = html;
}

function goToPage(page) {
  currentPage = page;
  renderProducts();
}

// Search
document.getElementById("searchInput").addEventListener("input", function () {
  applyFilters();
});

// Category Filter
document.getElementById("categoryFilter").addEventListener("change", applyFilters);

// Sort
document.getElementById("sortPrice").addEventListener("change", function () {
  let value = this.value;
  if (value === "low") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (value === "high") {
    filteredProducts.sort((a, b) => b.price - a.price);
  }
  render();
});

// Apply Filters
function applyFilters() {
  let search = document.getElementById("searchInput").value.toLowerCase();
  let category = document.getElementById("categoryFilter").value;

  filteredProducts = products.filter(p => {
    return (
      (p.name.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)) &&
      (category === "" || p.category === category)
    );
  });

  currentPage = 1;
  render();
}

// Bulk Select
function toggleSelect(id) {
  selectedItems.has(id) ? selectedItems.delete(id) : selectedItems.add(id);
}

// Bulk Delete
function deleteSelected() {
  products = products.filter(p => !selectedItems.has(p.id));
  selectedItems.clear();
  filteredProducts = products;
  render();
}

// Export Data
function exportData() {
  let blob = new Blob([JSON.stringify(filteredProducts, null, 2)], {
    type: "application/json"
  });
  let link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "filtered-products.json";
  link.click();
}
