
const API_URL = "http://localhost:3000/items";

let allItems = [];

document.addEventListener("DOMContentLoaded", function () {
  loadItems();

  const categoryFilter = document.getElementById("categoryFilter");
  categoryFilter.addEventListener("change", function () {
    filterAndRenderItems();
  });

  const itemForm = document.getElementById("itemForm");
  itemForm.addEventListener("submit", handleFormSubmit);
});

async function loadItems() {
  const spinner = document.getElementById("loadingSpinner");
  const errorBox = document.getElementById("errorMessage");

  spinner.classList.remove("d-none");
  errorBox.classList.add("d-none");

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to fetch items. Status: " + response.status);
    }

    const data = await response.json();
    allItems = data;
    filterAndRenderItems();

  } catch (error) {
    errorBox.textContent = "Could not load items. Make sure JSON Server is running on port 3000.";
    errorBox.classList.remove("d-none");
  } finally {
    spinner.classList.add("d-none");
  }
}

function filterAndRenderItems() {
  const categoryFilter = document.getElementById("categoryFilter");
  const selectedCategory = categoryFilter.value;

  let filteredItems = [];
  for (let i = 0; i < allItems.length; i++) {
    if (selectedCategory === "All" || allItems[i].category === selectedCategory) {
      filteredItems.push(allItems[i]);
    }
  }

  renderList(filteredItems);
}

function renderList(items) {
  const itemsList = document.getElementById("itemsList");
  itemsList.innerHTML = "";

  if (items.length === 0) {
    itemsList.innerHTML = "<p class='text-muted'>No items to show.</p>";
    return;
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    let cardClass = "item-card card h-100";
    if (item.category === "Lost") {
      cardClass += " lost";
    } else {
      cardClass += " found";
    }

    let statusClass = "badge status-pending";
    if (item.status === "Claimed") {
      statusClass = "badge status-claimed";
    }

    const cardHTML =
      "<div class='col-md-4'>" +
        "<div class='" + cardClass + "'>" +
          "<div class='card-body'>" +
            "<h3 class='h6 card-title'>" + item.itemName + "</h3>" +
            "<p class='mb-1'><strong>Category:</strong> " + item.category + "</p>" +
            "<p class='mb-1'><strong>Description:</strong> " + item.description + "</p>" +
            "<p class='mb-1'><strong>Location:</strong> " + item.location + "</p>" +
            "<p class='mb-1'><strong>Date:</strong> " + item.date + "</p>" +
            "<p class='mb-1'><strong>Contact:</strong> " + item.contactInfo + "</p>" +
            "<span class='" + statusClass + "'>" + item.status + "</span>" +
          "</div>" +
        "</div>" +
      "</div>";

    itemsList.innerHTML += cardHTML;
  }
}

async function handleFormSubmit(event) {
  event.preventDefault();

  const formSuccess = document.getElementById("formSuccess");
  formSuccess.classList.add("d-none");

  const isValid = validateForm();
  if (!isValid) {
    return;
  }

  const newItem = {
    itemName: document.getElementById("itemName").value.trim(),
    category: document.getElementById("category").value,
    description: document.getElementById("description").value.trim(),
    location: document.getElementById("location").value.trim(),
    date: document.getElementById("date").value,
    contactInfo: document.getElementById("contactInfo").value.trim(),
    status: "Pending"
  };

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newItem)
    });

    if (!response.ok) {
      throw new Error("Failed to submit item. Status: " + response.status);
    }

    formSuccess.classList.remove("d-none");

    document.getElementById("itemForm").reset();

    await loadItems();

  } catch (error) {
    const errorBox = document.getElementById("errorMessage");
    errorBox.textContent = "Could not submit the item. Please try again.";
    errorBox.classList.remove("d-none");
  }
}

function validateForm() {
  let isValid = true;

  const itemName = document.getElementById("itemName").value.trim();
  const category = document.getElementById("category").value;
  const description = document.getElementById("description").value.trim();
  const location = document.getElementById("location").value.trim();
  const date = document.getElementById("date").value;
  const contactInfo = document.getElementById("contactInfo").value.trim();

  document.getElementById("itemNameError").textContent = "";
  document.getElementById("categoryError").textContent = "";
  document.getElementById("descriptionError").textContent = "";
  document.getElementById("locationError").textContent = "";
  document.getElementById("dateError").textContent = "";
  document.getElementById("contactInfoError").textContent = "";

  if (itemName === "") {
    document.getElementById("itemNameError").textContent = "Item name is required.";
    isValid = false;
  }

  if (category === "") {
    document.getElementById("categoryError").textContent = "Please select a category.";
    isValid = false;
  }

  if (description === "") {
    document.getElementById("descriptionError").textContent = "Description is required.";
    isValid = false;
  }

  if (location === "") {
    document.getElementById("locationError").textContent = "Location is required.";
    isValid = false;
  }

  if (date === "") {
    document.getElementById("dateError").textContent = "Date is required.";
    isValid = false;
  }

  if (contactInfo === "") {
    document.getElementById("contactInfoError").textContent = "Contact info is required.";
    isValid = false;
  } else {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[0-9-]{10,13}$/;

    if (!emailPattern.test(contactInfo) && !phonePattern.test(contactInfo)) {
      document.getElementById("contactInfoError").textContent =
        "Enter a valid email (e.g. name@example.com) or phone number.";
      isValid = false;
    }
  }

  return isValid;
}
