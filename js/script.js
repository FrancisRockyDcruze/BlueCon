const scanBtn = document.getElementById("scanBtn");
const spinner = document.getElementById("loadingSpinner");
const banner = document.getElementById("bluetoothBanner");

const selectedList = document.getElementById("selectedDevices");
const connectedList = document.getElementById("connectedDevices");

const selectedCount = document.getElementById("selectedCount");
const connectedCount = document.getElementById("connectedCount");

const selectedDevices = [];
const connectedDevices = [];

scanBtn.addEventListener("click", async () => {
    banner.textContent =
        "Bluetooth is turned off or unavailable. Please enable it and try again.";
    // banner.classList.add("hidden"); // hide banner by default

    if (!navigator.bluetooth) {
        banner.textContent = "Bluetooth is not supported in this browser.";
        banner.classList.remove("hidden");
        return;
    }

  spinner.classList.remove("hidden");

  try {
    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true
    });

    // Prevent duplicates
    if (selectedDevices.find(d => d.id === device.id)) {
      spinner.classList.add("hidden");
      return;
    }

    selectedDevices.push(device);
    updateSelectedList();

    // Connect device
    const server = await device.gatt.connect();
    connectedDevices.push(device);
    updateConnectedList();

    device.addEventListener("gattserverdisconnected", () => {
      const index = connectedDevices.findIndex(d => d.id === device.id);
      if (index !== -1) {
        connectedDevices.splice(index, 1);
        updateConnectedList();
      }
    });

  } catch (error) {
    if (error.name !== "NotFoundError") {
      banner.textContent =
        "Bluetooth is turned off or unavailable. Please enable it and try again.";
      banner.classList.remove("hidden");
    }
} finally {
    spinner.classList.add("hidden");
  }
});

function updateSelectedList() {
  selectedList.innerHTML = "";
  selectedDevices.forEach(device => {
    const li = document.createElement("li");
    li.textContent = device.name || "Unknown Device";
    selectedList.appendChild(li);
  });
  selectedCount.textContent = selectedDevices.length;
}

function updateConnectedList() {
  connectedList.innerHTML = "";
  connectedDevices.forEach(device => {
    const li = document.createElement("li");
    li.textContent = device.name || "Unknown Device";
    connectedList.appendChild(li);
  });
  connectedCount.textContent = connectedDevices.length;
}
