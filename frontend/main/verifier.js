document.getElementById("verify-btn").addEventListener("click", async () => {
  const reader = document.getElementById("reader");
  reader.style.display = "block";


  const baseUrl = window.location.origin
  const html5QrCode = new Html5Qrcode("reader");

  const cameras = await Html5Qrcode.getCameras();
  if (!cameras || cameras.length === 0) {
    alert("No camera found");
    return;
  }

const backCam = cameras.find(cam => /back|rear/i.test(cam.label));
const cameraId = backCam ? backCam.id : cameras[0].id;


  html5QrCode.start(
    cameraId,
    { fps: 10, qrbox: 200, disableFlip: false},
    async (decodedText) => {
      html5QrCode.stop();
      showLoading();

      const response = await fetch(`${baseUrl}/api/verify-pass/${decodedText}`, {
        method: "POST",
      });
      const result = await response.json();
      hideLoading();
      if (result.success) {
        showPopup("Pass Verified ✅");
      } else {
        showPopup("Unauthorized Pass ❌");
      }
    },
    (error) => {
      console.log(`QR Code scan error: ${error}`);
    }
  );
});

function showPopup(message) {
  document.getElementById("popup-message").innerText = message;
  document.getElementById("popup").style.display = "flex";
}

function hidePopup() {
  document.getElementById("popup").style.display = "none";
}

function showLoading() {
  document.getElementById("loading").style.display = "flex";
}

function hideLoading() {
  document.getElementById("loading").style.display = "none";
}

