// Câu 2: viết JavaScript tại đây

const API_URL = 'http://localhost:4000';

// Hàm có sẵn: đổi giờ UTC sang giờ Việt Nam, vd "08:00 12/09/2026"
const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit', minute: '2-digit',
    day: '2-digit', month: '2-digit', year: 'numeric',
  });

// ─────────────────────────────────────────────
// Câu 2a – formatSeats(event)
// Trả về "Còn x/y chỗ" hoặc "Hết chỗ"
// ─────────────────────────────────────────────
const formatSeats = (event) => {
  const remaining = event.capacity - event.registeredCount;
  if (remaining <= 0) return 'Hết chỗ';
  return `Còn ${remaining}/${event.capacity} chỗ`;
};

// ─────────────────────────────────────────────
// Câu 2b – renderEvents(events)
// Tạo card bằng createElement, KHÔNG dùng innerHTML
// ─────────────────────────────────────────────
const renderEvents = (events) => {
  const eventList = document.getElementById('event-list');

  // Tạo fragment chứa tất cả card
  const fragment = document.createDocumentFragment();

  events.forEach((event) => {
    const isFull = event.registeredCount >= event.capacity;

    // <article class="event-card [event-card--full]">
    const article = document.createElement('article');
    article.classList.add('event-card');
    if (isFull) article.classList.add('event-card--full');

    // <img>
    const img = document.createElement('img');
    img.setAttribute('src', 'img/event.svg');
    img.setAttribute('alt', `Ảnh sự kiện ${event.name}`);

    // <div class="card-body">
    const cardBody = document.createElement('div');
    cardBody.classList.add('card-body');

    // <h2 class="card-title"><a href="...">...</a></h2>
    const h2 = document.createElement('h2');
    h2.classList.add('card-title');
    const link = document.createElement('a');
    link.setAttribute('href', `event-detail.html?id=${event.id}`);
    link.textContent = event.name;
    h2.appendChild(link);

    // <p class="card-time"><time datetime="...">...</time></p>
    const pTime = document.createElement('p');
    pTime.classList.add('card-time');
    const timeEl = document.createElement('time');
    timeEl.setAttribute('datetime', event.startTime);
    timeEl.textContent = formatDateTime(event.startTime);
    pTime.appendChild(timeEl);

    // <p class="card-location">...</p>
    const pLocation = document.createElement('p');
    pLocation.classList.add('card-location');
    pLocation.textContent = event.location;

    // <p class="card-seats"> "Còn x/y chỗ" hoặc <span class="badge-full">Hết chỗ</span> </p>
    const pSeats = document.createElement('p');
    pSeats.classList.add('card-seats');

    if (isFull) {
      const badge = document.createElement('span');
      badge.classList.add('badge-full');
      badge.textContent = 'Hết chỗ';
      pSeats.appendChild(badge);
    } else {
      pSeats.textContent = formatSeats(event);
    }

    // Lắp ráp card
    cardBody.appendChild(h2);
    cardBody.appendChild(pTime);
    cardBody.appendChild(pLocation);
    cardBody.appendChild(pSeats);
    article.appendChild(img);
    article.appendChild(cardBody);
    fragment.appendChild(article);
  });

  // Thay thế nội dung cũ bằng replaceChildren (không dùng innerHTML)
  eventList.replaceChildren(fragment);
};

// ─────────────────────────────────────────────
// Câu 2c – loadEvents(keyword)
// Gọi API, cập nhật #status, render kết quả
// ─────────────────────────────────────────────
const loadEvents = async (keyword = '') => {
  const statusEl = document.getElementById('status');

  // Dựng URL với URLSearchParams
  const params = new URLSearchParams({ pageSize: 50 });
  if (keyword !== '') {
    params.set('q', keyword);
  }
  const url = `${API_URL}/api/events?${params.toString()}`;

  // Hiển thị "Đang tải…" trước khi gọi API
  statusEl.textContent = 'Đang tải…';

  try {
    const response = await fetch(url);

    // Kiểm tra response.ok để bắt lỗi máy chủ (4xx, 5xx)
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();
    const events = data.items ?? [];

    // Render card
    renderEvents(events);

    // Cập nhật trạng thái
    if (events.length === 0) {
      statusEl.textContent = 'Không có sự kiện nào khớp từ khoá.';
    } else {
      statusEl.textContent = `Tìm thấy ${data.totalCount} sự kiện`;
    }
  } catch {
    // Lỗi mạng hoặc lỗi máy chủ
    statusEl.textContent = 'Không tải được dữ liệu, vui lòng thử lại.';
  }
};

// ─────────────────────────────────────────────
// Khởi động: load ngay khi mở trang
// ─────────────────────────────────────────────
loadEvents();

// Lắng nghe sự kiện gửi form
document.getElementById('search-form').addEventListener('submit', (e) => {
  e.preventDefault();                           // chặn tải lại trang
  const keyword = document.getElementById('keyword').value.trim();  // cắt khoảng trắng
  loadEvents(keyword);
});
