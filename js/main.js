// ===== Firebase =====
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {
  getDatabase, ref, push, onValue, remove, update
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "YOUR_KEY",
  authDomain: "demotest-4f9d8.firebaseapp.com",
  databaseURL: "https://demotest-4f9d8-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "demotest-4f9d8",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ===== INDEX =====
const btnThem = document.getElementById("btnThem");
const danhSachMon = document.getElementById("danhSachMon");

if (btnThem) {
  btnThem.onclick = () => {
    const ten = tenMon.value;
    const tinchi = soTinChi.value;
    if (!ten || !tinchi) return alert("Nhập đủ!");

    push(ref(db, "monhoc"), {
      ten,
      tinchi,
      createdAt: Date.now()
    });
  };

  onValue(ref(db, "monhoc"), snap => {
    danhSachMon.innerHTML = "";
    snap.forEach(s => {
      danhSachMon.innerHTML += `
        <li>
          ${s.val().ten}
          <a href="mon.html?id=${s.key}">➡️ Chi tiết</a>
        </li>`;
    });
  });
}

// ===== MON.HTML =====
const params = new URLSearchParams(location.search);
const monId = params.get("id");

if (monId) {
  const monRef = ref(db, "monhoc/" + monId);
  const diemRef = ref(db, "diem/" + monId);

  onValue(monRef, s => {
    if (s.exists()) tenMonTitle.innerText = s.val().ten;
  });

  btnLuuDiem.onclick = () => {
    push(diemRef, {
      chuyenCan: chuyenCan.value,
      kiemTra: kiemTra.value,
      thi: thi.value,
      time: Date.now()
    });
  };

  onValue(diemRef, s => {
    dsDiem.innerHTML = "";
    const arr = [];
    s.forEach(i => arr.push({ id: i.key, ...i.val() }));

    // 🔄 Mới → cũ
    arr.sort((a, b) => b.time - a.time);

    arr.forEach((d, idx) => {
      dsDiem.innerHTML += `
        <li>
          Lần ${idx + 1} | CC: ${d.chuyenCan} | KT: ${d.kiemTra} | Thi: ${d.thi}
          <button onclick="xoaDiem('${d.id}')">🗑️</button>
        </li>`;
    });

    // 📊 Lấy mới nhất làm chính thức
    if (arr[0]) {
      update(monRef, { diemChinh: arr[0] });
    }
  });

  window.xoaDiem = id => remove(ref(db, `diem/${monId}/${id}`));
}