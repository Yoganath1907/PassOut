document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("requests-container").innerHTML = "<p>Loading...</p>";
  loadRequests();
});

const baseUrl = window.location.origin

async function loadRequests() {
  try {
    const response = await fetch(`${baseUrl}/api/all-requests`);
    const data = await response.json();

    const container = document.getElementById("requests-container");
    container.innerHTML = "";

    if (data.requests?.length) {
      data.requests.forEach(req => {
        const card = document.createElement("div");
        card.className = "request-card";
        card.innerHTML = `
          <p><strong>Name:</strong> ${req.name}</p>
          <p><strong>Reg No:</strong> ${req.regno}</p>
          <p><strong>Email:</strong> ${req.email}</p>
          <p><strong>Department:</strong> ${req.department}</p>
          <p><strong>Reason:</strong> ${req.reason}</p>
          <p><strong>Date:</strong> ${new Date(req.date).toLocaleDateString()}</p>
          <div class="button-group">
            <button class="approve-btn" onclick="approveRequest('${req._id}')">Approve</button>
            <button class="decline-btn" onclick="declineRequest('${req._id}')">Decline</button>
          </div>
        `;
        container.appendChild(card);
      });
    } else {
      container.innerHTML = '<div class="no-requests">No pending requests</div>';
    }
  } catch (error) {
    document.getElementById("requests-container").innerHTML = "<p>Failed to load requests</p>";
  }
}

function approveRequest(requestId) {
  showLoading();

  fetch(`${baseUrl}/api/approve-request/${requestId}`, {
    method: "DELETE"
  })
  .then(response => response.json())
  .then(data => {
    //alert(data.message);
    loadRequests();
  })
  
  .catch(err => {
    alert("Failed to approve request");
  })

  .finally(() => {
    hideLoading();
  });
}

function declineRequest(requestId) {
  showLoading();

  fetch(`${baseUrl}/api/decline-request/${requestId}`, {
    method: "DELETE"
  })
  .then(response => response.json())
  .then(data => {
    //alert(data.message);
    loadRequests();
  })
  .catch(err => {
    alert("Failed to decline request");
  })
  
  .finally(() => {
    hideLoading();
  });
}

function showLoading() {
  document.getElementById("loading").style.display = "flex";
}

function hideLoading() {
  document.getElementById("loading").style.display = "none";
}
