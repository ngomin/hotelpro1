/* ================== KHAI BÁO DỮ LIỆU ================== */

let rooms = JSON.parse(localStorage.getItem("rooms")) || [];
let customers = JSON.parse(localStorage.getItem("customers")) || [];

const defaultPrices = {
    "Standard": 500000,
    "Deluxe": 1000000,
    "VIP": 2000000
};

function saveData() {
    localStorage.setItem("rooms", JSON.stringify(rooms));
    localStorage.setItem("customers", JSON.stringify(customers));
}

/* ================= THÊM PHÒNG = AUTO CHECK-IN ================= */

function addBooking() {

    let name = document.getElementById("cusName")?.value.trim();
    let phone = document.getElementById("cusPhone")?.value.trim();
    let type = document.getElementById("roomType")?.value;

    if (!name || !phone || !type) {
        alert("Nhập đầy đủ thông tin!");
        return;
    }

    // Tạo mã phòng tự động
    let roomCode = "R" + (rooms.length + 1);

    let newRoom = {
        code: roomCode,
        name,
        phone,
        type,
        price: defaultPrices[type],
        status: "Đang ở"
    };

    rooms.push(newRoom);

    if (!customers.find(c => c.phone === phone)) {
        customers.push({ name, phone });
    }

    saveData();

    alert("Thêm phòng và Check-in thành công!");

    renderDashboard();
    renderCheckin();
}

/* ================= CHECK-IN TABLE ================= */

function renderCheckin() {

    let table = document.getElementById("checkinTable");
    if (!table) return;

    table.innerHTML = "";

    rooms.forEach((r, index) => {

        table.innerHTML += `
        <tr>
            <td>${r.name}</td>
            <td>${r.phone}</td>
            <td>${r.code}</td>
            <td>${r.type}</td>
            <td>
                <button onclick="checkOut(${index})">Check-out</button>
            </td>
        </tr>
        `;
    });
}

/* ================= CHECK-OUT = XÓA PHÒNG ================= */

function checkOut(index) {

    if (!confirm("Xác nhận Check-out?")) return;

    rooms.splice(index, 1);

    saveData();
    renderCheckin();
    renderDashboard();
}

/* ================= DASHBOARD ================= */

function renderDashboard() {

    if (!document.getElementById("totalRooms")) return;

    document.getElementById("totalRooms").innerText = rooms.length;
    document.getElementById("occupiedRooms") &&
        (document.getElementById("occupiedRooms").innerText = rooms.length);
    document.getElementById("totalCustomers") &&
        (document.getElementById("totalCustomers").innerText = customers.length);
}

/* ================= INVOICE ================= */

function loadInvoiceRooms() {

    let select = document.getElementById("invoiceRoom");
    if (!select) return;

    select.innerHTML = `<option value="">-- Chọn phòng --</option>`;

    rooms.forEach(r => {

        select.innerHTML += `
            <option value="${r.code}">
                ${r.code} - ${r.name}
            </option>
        `;
    });
}

/* Khi chọn phòng -> hiện loại phòng + giá + tự tính tiền */
function updateRoomPrice() {

    let roomCode = document.getElementById("invoiceRoom")?.value;

    let room = rooms.find(r => r.code === roomCode);

    let priceInput = document.getElementById("price");
    let typeInput = document.getElementById("roomTypeDisplay");

    if (room) {
        priceInput.value = room.price;

        if (typeInput) {
            typeInput.value = room.type;
        }

        calculateRoomTotal();
    } else {
        priceInput.value = "";
        if (typeInput) typeInput.value = "";
        document.getElementById("roomTotal").value = "";
    }
}

/* Tự tính tiền phòng khi đổi số đêm */
function calculateRoomTotal() {

    let price = Number(document.getElementById("price")?.value || 0);
    let nights = Number(document.getElementById("nights")?.value || 0);

    if (!price || !nights) {
        document.getElementById("roomTotal").value = "";
        return;
    }

    let total = price * nights;

    document.getElementById("roomTotal").value = total.toLocaleString();
}

/* Thêm dịch vụ */
function addService() {

    let serviceList = document.getElementById("serviceList");

    serviceList.innerHTML += `
        <div class="service-row">
            <input type="text" placeholder="Tên dịch vụ">
            <input type="number" placeholder="Giá dịch vụ" class="servicePrice" onchange="updateServiceTotal()">
        </div>
    `;
}

/* Tính tổng dịch vụ realtime */
function updateServiceTotal() {

    let servicePrices = document.querySelectorAll(".servicePrice");
    let serviceTotal = 0;

    servicePrices.forEach(s => {
        serviceTotal += Number(s.value || 0);
    });

    document.getElementById("serviceTotal").value = serviceTotal.toLocaleString();
}

/* TÍNH HÓA ĐƠN */
function calculateInvoice() {

    let roomCode = document.getElementById("invoiceRoom").value;
    let price = Number(document.getElementById("price").value);
    let nights = Number(document.getElementById("nights").value);
    let discount = Number(document.getElementById("discount").value || 0);

    if (!roomCode || !price || !nights) {
        alert("Nhập đầy đủ thông tin!");
        return;
    }

    let roomTotal = price * nights;

    let servicePrices = document.querySelectorAll(".servicePrice");
    let serviceTotal = 0;

    servicePrices.forEach(s => {
        serviceTotal += Number(s.value || 0);
    });

    let tax = (roomTotal + serviceTotal) * 0.1;

    let finalTotal = roomTotal + serviceTotal + tax - discount;

    document.getElementById("invoiceResult").innerHTML = `
        <tr>
            <td>${roomTotal.toLocaleString()}</td>
            <td>${serviceTotal.toLocaleString()}</td>
            <td>${tax.toLocaleString()}</td>
            <td>${discount.toLocaleString()}</td>
            <td>${finalTotal.toLocaleString()}</td>
        </tr>
    `;

    alert("Thanh toán thành công!");

    /* Sau thanh toán -> XÓA PHÒNG */
    let index = rooms.findIndex(r => r.code === roomCode);

    if (index !== -1) {
        rooms.splice(index, 1);
    }

    saveData();
    loadInvoiceRooms();
    renderDashboard();
    renderCheckin();
}
function showRoomPrice() {

    let type = document.getElementById("roomType")?.value;
    let priceInput = document.getElementById("roomPrice");

    if (!priceInput) return;

    if (!type || !defaultPrices[type]) {
        priceInput.value = "";
        return;
    }

    let price = defaultPrices[type];

    priceInput.value = price.toLocaleString("vi-VN") + " VNĐ";
}
/* ================= INIT ================= */

renderDashboard();
renderCheckin();
loadInvoiceRooms();