let email = localStorage.getItem("userEmail");
let userName = localStorage.getItem("userName");

if (userName) {
  document.getElementById("student-name").textContent = userName;
} else {
  document.getElementById("student-name").textContent = "Student";
}

if (!email) {
  email = prompt("Enter your email:");
  if (email) localStorage.setItem("userEmail", email);
}

const baseUrl = window.location.origin

window.addEventListener("DOMContentLoaded", loadRequests);

document.getElementById("create-btn").addEventListener("click", async () => {
  const name = document.getElementById("name").value;
  const regno = document.getElementById("regno").value;
  const department = document.getElementById("department").value;
  const reason = document.getElementById("reason").value;
  const date = document.getElementById("date").value;

  if (!email || !regno || !name || !department || !reason || !date) {
    showPopup("Fill all fields");
    return;
  }

  try {
    const response = await fetch(`${baseUrl}/api/create-request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name, regno, department, reason, date }),
    });

    const result = await response.json();
    showPopup(result.message);

    if (response.ok) {
      document.getElementById("name").value = "";
      document.getElementById("regno").value = "";
      document.getElementById("department").value = "";
      document.getElementById("reason").value = "";
      document.getElementById("date").value = "";
      loadRequests();
    }
  } catch (error) {
    showPopup("Request failed");
  }
});

async function loadRequests() {
  if (!email) return;

  try {
    const response = await fetch(`${baseUrl}/api/view-requests?email=${email}`);
    const data = await response.json();

    const container = document.getElementById("requests-container");
    container.innerHTML = "";

    if (data.requests?.length) {
      data.requests.forEach(req => {
        const card = document.createElement("div");
        card.className = "request-card";
        card.innerHTML = `
          <p><strong>Name:</strong> ${req.name}</p>
          <p><strong>Roll No:</strong> ${req.regno}</p>
          <p><strong>Department:</strong> ${req.department}</p>
          <p><strong>Reason:</strong> ${req.reason}</p>
          <p><strong>Date:</strong> ${new Date(req.date).toLocaleDateString()}</p>
        `;
        container.appendChild(card);
      });
    } else {
      container.innerHTML = '<div class="no-requests">No requests found</div>';

    }
  } catch (error) {
    document.getElementById("requests-container").innerHTML = "<p>Failed to load requests</p>";
  }
}

function showPopup(message) {
  document.getElementById("popup-message").innerText = message;
  document.getElementById("popup").style.display = "flex";
}

function hidePopup() {
  document.getElementById("popup").style.display = "none";
}
