


const API_URL = "http://localhost:3000/items";


let allItems = [];


document.addEventListener("DOMContentLoaded", function () {
  loadItems();

 
  const editForm = document.getElementById("editForm");
  editForm.addEventListener("submit", handleEditSubmit);

  
  const cancelEditBtn = document.getElementById("cancelEditBtn");
  cancelEditBtn.addEventListener("click", hideEditForm);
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

    renderTable(allItems);
    showStats(allItems);

  } catch (error) {
    errorBox.textContent = "Could not load items. Make sure JSON Server is running on port 3000.";
    errorBox.classList.remove("d-none");
  } finally {
    spinner.classList.add("d-none");
  }
}


function renderTable(items) {
  const tableBody = document.getElementById("itemsTableBody");
  tableBody.innerHTML = "";

  if (items.length === 0) {
    tableBody.innerHTML = "<tr><td colspan='7' class='text-center'>No items found.</td></tr>";
    return;
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    const row = document.createElement("tr");

    row.innerHTML =
      "<td>" + item.itemName + "</td>" +
      "<td>" + item.category + "</td>" +
      "<td>" + item.location + "</td>" +
      "<td>" + item.date + "</td>" +
      "<td>" + item.contactInfo + "</td>" +
      "<td>" + item.status + "</td>" +
      "<td>" +
        "<button class='btn btn-sm btn-primary me-1 edit-btn'>Edit</button>" +
        "<button class='btn btn-sm btn-danger delete-btn'>Delete</button>" +
      "</td>";

    
    const editBtn = row.querySelector(".edit-btn");
    editBtn.addEventListener("click", function () {
      showEditForm(item);
    });

    const deleteBtn = row.querySelector(".delete-btn");
    deleteBtn.addEventListener("click", function () {
      deleteItem(item.id);
    });

    tableBody.appendChild(row);
  }
}


function showStats(items) {
  let total = items.length;
  let lostCount = 0;
  let foundCount = 0;
  let claimedCount = 0;

  for (let i = 0; i < items.length; i++) {
    if (items[i].category === "Lost") {
      lostCount++;
    } else if (items[i].category === "Found") {
      foundCount++;
    }

    if (items[i].status === "Claimed") {
      claimedCount++;
    }
  }

  document.getElementById("statTotal").textContent = total;
  document.getElementById("statLost").textContent = lostCount;
  document.getElementById("statFound").textContent = foundCount;
  document.getElementById("statClaimed").textContent = claimedCount;
}


function showEditForm(item) {
  document.getElementById("editId").value = item.id;
  document.getElementById("editItemName").value = item.itemName;
  document.getElementById("editStatus").value = item.status;

  document.getElementById("editSection").classList.remove("d-none");
}


function hideEditForm() {
  document.getElementById("editForm").reset();
  document.getElementById("editSection").classList.add("d-none");
}


async function handleEditSubmit(event) {
  event.preventDefault();

  const errorBox = document.getElementById("errorMessage");

  const id = document.getElementById("editId").value;
  const updatedItemName = document.getElementById("editItemName").value.trim();
  const updatedStatus = document.getElementById("editStatus").value;

  const updatedData = {
    itemName: updatedItemName,
    status: updatedStatus
  };

  try {
    const response = await fetch(API_URL + "/" + id, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(updatedData)
    });

    if (!response.ok) {
      throw new Error("Failed to update item. Status: " + response.status);
    }

    hideEditForm();
    await loadItems();

  } catch (error) {
    errorBox.textContent = "Could not update the item. Please try again.";
    errorBox.classList.remove("d-none");
  }
}


async function deleteItem(id) {
  const confirmed = confirm("Are you sure you want to delete this item?");

  if (!confirmed) {
    return;
  }

  const errorBox = document.getElementById("errorMessage");

  try {
    const response = await fetch(API_URL + "/" + id, {
      method: "DELETE"
    });

    if (!response.ok) {
      throw new Error("Failed to delete item. Status: " + response.status);
    }

    await loadItems();

  } catch (error) {
    errorBox.textContent = "Could not delete the item. Please try again.";
    errorBox.classList.remove("d-none");
  }
}
