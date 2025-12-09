/* ---------------- theme (بدون تغيير) ---------------- */
const body = document.body;
const themeToggle = document.getElementById("themeToggle");
const icon = themeToggle.querySelector("i");

const savedTheme = localStorage.getItem("theme");

if (savedTheme) {
    body.classList.add(savedTheme);
    if (savedTheme === "dark") {
        icon.classList.replace("fa-sun", "fa-moon");
    } else {
        icon.classList.replace("fa-moon", "fa-sun");
    }
} else {
    body.classList.add("light");
}

themeToggle.addEventListener("click", () => {
    if (body.classList.contains("light")) {
        body.classList.replace("light", "dark");
        icon.classList.replace("fa-sun", "fa-moon");
        localStorage.setItem("theme", "dark");
    } else {
        body.classList.replace("dark", "light");
        icon.classList.replace("fa-moon", "fa-sun");
        localStorage.setItem("theme", "light");
    }
});

/* ---------------- cart (data + helpers) ---------------- */
let cart = JSON.parse(localStorage.getItem("cart") || "[]");

// cartData يخزن الكمية وسعر الوحدة لكل منتج حسب id
let cartData = JSON.parse(localStorage.getItem("cartData") || "{}");

const ubdetCart = () => {
    const iconCart = document.getElementById("cartCount");
    iconCart.textContent = cart.length;
};

ubdetCart();

/* ---------------- تحديث المجموع النهائي (محسوب من cart + cartData) ---------------- */
function updateTotalPrice() {
    // نحسب من صفر كل مرة (مهم لإعادة الحساب الصحيح)
    let totalPrice = 0;

    // نستخدم مصفوفة cart (التي تحتوي على منتجات فعليًا) لتحديد أي منتجات معروضة
    cart.forEach(product => {
        const id = product.id;
        const stored = cartData[id];

        // لو فيه دخل مخزن نستخدمه، وإلا نفترض quantity = 1 و unitPrice من product.price
        const qty = stored && typeof stored.quantity === "number" ? stored.quantity : 1;
        const unit = stored && typeof stored.unitPrice === "number" ? stored.unitPrice : product.price;

        totalPrice += qty * unit;
    });

    const totalPriceElmen = document.getElementById("total-price");
    if (totalPriceElmen) totalPriceElmen.textContent = "E£" + totalPrice;
}
updateTotalPrice();

/* ---------------- renderCart (يعرض كل العناصر ويبدأ listeners) ---------------- */
function renderCart(items) {
    const Cartcontainr = document.getElementById("cart-items");
    Cartcontainr.innerHTML = "";

    if (cart.length === 0) {
        Cartcontainr.innerHTML = `<p class="cart-empty">Cart is empty</p>`;
        ubdetCart();
        return;
    }

    items.forEach(product => {
        // create card
        const item = document.createElement("div");
        item.classList.add("cart"); // class عام للكارد
        item.innerHTML = `
            <article class="cart-item">
                <img src="${product.thumbnail}" alt="صورة منتج" class="product-img" />
                <div class="item-details">
                    <h3 class="product-title">${product.title}</h3>
                    <p class="product-meta">${product.category}</p>
                    <div class="controls">
                        <label class="qty">
                            الكمية
                            <input type="number" min="1" class="inpPrce" value="1" />
                        </label>
                        <button data-id="${product.id}" class="delete-item">حذف</button>
                    </div>
                </div>
                <div class="price priNum">E£${product.price}</div>
            </article>`;

        Cartcontainr.appendChild(item);

        // الحصول على عناصر داخل الكارد (مهم أن نستخدم item.querySelector)
        const inpPrce = item.querySelector(".inpPrce");
        const price = item.querySelector(".priNum");
        const unitPrice = product.price;
        const id = product.id;

        // إذا فيه بيانات محفوظة للمنتج، نستخدمها لعرض الكمية والسعر
        if (cartData[id]) {
            // تأكد من وجود input و price قبل التعديل
            if (inpPrce) inpPrce.value = cartData[id].quantity;
            if (price) price.textContent = "E£" + (cartData[id].quantity * unitPrice);
        } else {
            // افتراض قيمة 1 لو مفيش بيانات مخزنة (لا نحفظها الآن إلا بعد تغيّر المستخدم)
            if (price) price.textContent = "E£" + unitPrice;
        }

        // listener لتغيير الكمية
        if (inpPrce) {
            inpPrce.addEventListener("change", () => {
                let qty = Number(inpPrce.value);
                if (isNaN(qty) || qty < 1) {
                    qty = 1;
                    inpPrce.value = qty; // تصحيح واجهة المستخدم
                }

                const total = qty * unitPrice;
                if (price) price.textContent = "E£" + total;

                // نحفظ في cartData تحت مفتاح id
                cartData[id] = {
                    quantity: qty,
                    unitPrice: unitPrice
                };
                localStorage.setItem("cartData", JSON.stringify(cartData));

                // ونعيد حساب المجموع النهائي
                updateTotalPrice();
            });
        }
    });

    // بعد بناء الواجهه لكل المنتجات ضَع event listeners لأزرار الحذف
    attachDeleteEvents();
}

/* ---------------- زر تفريغ السلة ---------------- */
const EmptyBasket = document.getElementById("EmptyBasket");
if (EmptyBasket) {
    EmptyBasket.addEventListener("click", () => {
        if (cart.length === 0) {
            Swal.fire({
                title: "تنبيه",
                text: "السلة فارغة بالفعل",
                icon: "info",
                confirmButtonText: "حسناً"
            });
            return;
        }

        Swal.fire({
            title: "مسح السلة؟",
            text: "هل تريد حذف جميع المنتجات؟",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "نعم",
            cancelButtonText: "إلغاء"
        }).then(result => {
            if (result.isConfirmed) {
                cart = [];
                cartData = {}; // مسح بيانات الكميات أيضاً
                localStorage.setItem("cart", JSON.stringify(cart));
                localStorage.setItem("cartData", JSON.stringify(cartData));

                renderCart(cart);
                ubdetCart();
                updateTotalPrice();

                Swal.fire("تم الحذف", "تم تفريغ السلة بنجاح", "success");
            }
        });
    });
}

/* ---------------- حذف عنصر واحد ---------------- */
function attachDeleteEvents() {
    const deleteButtons = document.querySelectorAll(".delete-item");
    deleteButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            Swal.fire({
                title: "مسح المنتج",
                text: "هل تريد حذف المنتج ؟",
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: "نعم",
                cancelButtonText: "إلغاء"
            }).then(result => {
                if (result.isConfirmed) {
                    const id = btn.getAttribute("data-id");

                    // حذف من مصفوفة cart (التي تحدد المنتجات المعروضة)
                    cart = cart.filter(item => item.id != id);
                    localStorage.setItem("cart", JSON.stringify(cart));

                    // حذف من cartData (الذي يخزن الكميات والسعر لكل منتج)
                    if (cartData[id]) {
                        delete cartData[id];
                        localStorage.setItem("cartData", JSON.stringify(cartData));
                    }

                    Swal.fire("تم الحذف", "تم حذف المنتج", "success");

                    renderCart(cart);
                    ubdetCart(); // تحديث العداد
                    updateTotalPrice();
                }
            });
        });
    });
}

/* ---------------- بدء التشغيل (render أولي) ---------------- */
renderCart(cart);
updateTotalPrice();
