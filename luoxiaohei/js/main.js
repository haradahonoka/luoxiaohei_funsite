const images = [
  "img/chara_1.png",
  "img/chara_2.png",
];

let current = 0;

const characterImage = document.getElementById("characterImage");
const backImage = document.getElementById("backImage");
const nextBtn = document.getElementById("nextBtn");

nextBtn.addEventListener("click", () => {
  current = (current + 1) % images.length;

  characterImage.src = images[current];

  const nextIndex = (current + 1) % images.length;
  backImage.src = images[nextIndex];

  nextBtn.style.transform = `rotate(${current * 180}deg)`;
});


// ===== Gallery =====

const modal = document.getElementById('galleryModal');
const modalImg = document.getElementById('modalImg');
const closeBtn = document.querySelector('.gallery-modal__close');
const slider = document.querySelector('.gallery__slider');

// 【修正1】取得対象を .gallery__image から .gallery__card に変更
let cards = [...document.querySelectorAll('.gallery__card')];

// 【修正2】カード全体（デコレーション含む）を複製する（trueで子要素まで複製）
const first = cards[0].cloneNode(true);
const last = cards[cards.length - 1].cloneNode(true);

slider.appendChild(first);
slider.prepend(last);

// 複製後のカード一覧を再取得
cards = [...document.querySelectorAll('.gallery__card')];

// モーダル（クリックイベント）
cards.forEach(card => {
  card.addEventListener('click', () => {
    // カードの中にある img 要素を探す
    const imgElement = card.querySelector('.gallery__image img');
    if (imgElement) {
      modalImg.src = imgElement.src;
      modal.classList.add('active');
    }
  });
});

closeBtn.addEventListener('click', () => {
  modal.classList.remove('active');
});

modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.classList.remove('active');
  }
});

// 【修正3】初期位置の設定（最初のクローンを飛び越えて、本物の1枚目に合わせる）
// scrollSnapType が邪魔をして初期配置がズレるのを防ぐため、一時的に解除して戻す
slider.style.scrollSnapType = 'none';
slider.scrollLeft = cards[1].offsetLeft - slider.offsetLeft - (slider.offsetWidth - cards[1].offsetWidth) / 2;
slider.style.scrollSnapType = 'x mandatory';

// 中央にあるカードを判定して .active をつける関数
function updateActive() {
  // スライダー全体の左端からの位置を取得
  const sliderRect = slider.getBoundingClientRect();
  // スライダーの「画面内における中央のX座標」を計算
  const sliderCenter = sliderRect.left + slider.offsetWidth / 2;

  let closestCard = null;
  let closestDistance = Infinity;

  cards.forEach(card => {
    // カードの「画面内における位置情報」をリアルタイムに取得
    const cardRect = card.getBoundingClientRect();
    // カードの「画面内における中央のX座標」を計算
    const cardCenter = cardRect.left + cardRect.width / 2;

    // スライダーの中央とカードの中央の距離を計算
    const distance = Math.abs(sliderCenter - cardCenter);

    if (distance < closestDistance) {
      closestDistance = distance;
      closestCard = card;
    }
  });

  // すべてのカードから一度 active クラスを削除
  cards.forEach(card => card.classList.remove('active'));

  // 一番中央に近かったカードに active クラスを付与
  if (closestCard) {
    closestCard.classList.add('active');
  }
}

// 無限ループのスクロール制御
slider.addEventListener('scroll', () => {
  updateActive();

  const maxScroll = slider.scrollWidth - slider.offsetWidth;
  const currentScroll = slider.scrollLeft;

  // 左端（最初のクローンの左側）に達したら、右側の本物へワープ
  if (currentScroll <= 0) {
    slider.style.scrollSnapType = 'none';
    // 右側の「最後から2番目（クローンされる前の最後の要素）」の位置を計算
    const targetCard = cards[cards.length - 2];
    slider.scrollLeft = targetCard.offsetLeft - slider.offsetLeft - (slider.offsetWidth - targetCard.offsetWidth) / 2;
    slider.style.scrollSnapType = 'x mandatory';
  }

  // 右端（最後のクローンの右側）に達したら、左側の本物へワープ
  if (currentScroll >= maxScroll - 1) { // 誤差対策で -1
    slider.style.scrollSnapType = 'none';
    // 左側の「2番目（クローンされる前の最初の要素）」の位置を計算
    const targetCard = cards[1];
    slider.scrollLeft = targetCard.offsetLeft - slider.offsetLeft - (slider.offsetWidth - targetCard.offsetWidth) / 2;
    slider.style.scrollSnapType = 'x mandatory';
  }
});

// セクションとナビリンクの対応を取得
const sections = document.querySelectorAll('section[id], div[id]'); // IDを持つセクション要素
const navLinks = document.querySelectorAll('ul.nav li a.nav_link');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');

        // 全リンクからactiveを削除
        navLinks.forEach((link) => link.classList.remove('active'));

        // 対応するリンクにactiveを付与
        const activeLink = document.querySelector(`ul.nav li a.nav_link[href="#${id}"]`);
        if (activeLink) activeLink.classList.add('active');
      }
    });
  },
  {
    threshold: 0.4, // セクションが40%見えたら発火（調整可）
  }
);

sections.forEach((section) => observer.observe(section));

document.addEventListener('DOMContentLoaded', () => {
  const navLinks = document.querySelectorAll('.nav_link');
  let rafId = null;

  // バネシミュレーター
  // stiffness（硬さ）damping（減衰） を調整して好みに
  function makeSpring(stiffness = 180, damping = 18, mass = 1) {
    return function run(from, to, onUpdate, onDone) {
      let pos = from, vel = 0;
      let last = null;
      function step(ts) {
        if (!last) last = ts;
        const dt = Math.min((ts - last) / 1000, 0.032);
        last = ts;
        const force = -stiffness * (pos - to) - damping * vel;
        vel += (force / mass) * dt;
        pos += vel * dt;
        onUpdate(pos);
        if (Math.abs(pos - to) < 0.15 && Math.abs(vel) < 0.15) {
          onUpdate(to);
          onDone && onDone();
        } else {
          rafId = requestAnimationFrame(step);
        }
      }
      rafId = requestAnimationFrame(step);
    };
  }

  const springScroll = makeSpring(180, 18);

  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  navLinks.forEach(link => {
    link.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();

      if (rafId) cancelAnimationFrame(rafId);

      const fromY   = window.scrollY;
      const targetY = target.getBoundingClientRect().top + fromY;
      const dir     = targetY > fromY ? -1 : 1; // スクロール先と逆方向へ溜める
      const PULL_DIST = 28;
      const PULL_DUR  = 220;
      const navEl     = this;
      const startPull = performance.now();

      function stepPull(now) {
        const t      = Math.min((now - startPull) / PULL_DUR, 1);
        const eased  = easeInOutSine(t);
        const offset = eased * PULL_DIST * dir;

        window.scrollTo(0, fromY + offset);
        navEl.style.transform = `translateX(${offset * 0.3}px)`;

        if (t < 1) {
          rafId = requestAnimationFrame(stepPull);
        } else {
          navEl.style.transform = '';
          const pulledY = fromY + PULL_DIST * dir;
          springScroll(
            pulledY,
            targetY,
            y => window.scrollTo(0, y),
            () => window.scrollTo(0, targetY)
          );
        }
      }
      rafId = requestAnimationFrame(stepPull);
    });
  });
});