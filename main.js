


const loader = document.getElementById("loader") 

let products = []
async function displayProducts() {
    try {
        loader.style.display = "block"
        const respons = await fetch("https://dummyjson.com/products?limit=2000")
        const data = await respons.json()
         products = data.products;
setTimeout(() =>{
     loader.style.display = "none"

     renderProducts(products)
    } , 1000)
    } catch (error) {
        Swal.fire({
  icon: "error",
  title: "Oops...",
  text: "Something went wrong!",
  footer: '<a href="#">Why do I have this issue?</a>'
});
    console.log(error)
        
    }
}
displayProducts()



function renderProducts(list) {
            const container = document.getElementById("container")
         container.innerHTML=""
        list.forEach(product => {
            const item = document.createElement("div")
            item.innerHTML=`
            <img src="${product.thumbnail}" alt="" class="imge">
<h3 class="ahmed">${product.title}</h3>
<p class="price">$${product.price}</p>
<p class="category">${product.category}</p>
<hr>
<button type="button" onclick="addToCart(${product.id})" id="btnCart" class="btn btn-primary">Add to card</button>
`
item.classList.add("cart")
container.appendChild(item)
        });
}





















const searchInput = document.getElementById("searchInput")
const butInp = document.getElementById('butInp')









function toLowerCase(){


    const filterTerm  = searchInput.value.toLowerCase().trim();

    const filtered = products.filter(product =>
        product.title.toLowerCase().includes(filterTerm) ||
        product.category.toLowerCase().includes(filterTerm)
    );

    renderProducts(filtered); // اعرض اللي اتفلتر
}





searchInput.addEventListener("input", toLowerCase);

// butInp.addEventListener("click", toLowerCase)













const categoryFilter = document.getElementById("categoryFilter")




categoryFilter.addEventListener("change" , () =>{
const selectcatagry = categoryFilter.value
// القيمه الي هيدخلها العميل تساوي القيمه الموجوده







const save = localStorage.getItem("catagry");

if (save) {
  categoryFilter.value = save;
  const filtered = products.filter(product => product.category === save);
  renderProducts(filtered);
} else {
  renderProducts(products);
}






// شرط بقول فيه لو العميل اختار قيمه فلترها وخليها تساوي اختيار العميل
  const filter2 = selectcatagry ? products.filter(product => 
    product.category === selectcatagry
)
 :products;


 
 localStorage.setItem("catagry", selectcatagry)

})

























const priceFilter = document.getElementById("priceFilter")

priceFilter.addEventListener("change", () =>{
    let sortedProducts = [... products]; // copy علشان متعدلش الأصل
const value = priceFilter.value
// هنا بساوي القيمه الي ادخلها العميل ب القيمه الي في html
if (value === "asc") {
    
    sortedProducts.sort((a,b) => a.price - b.price)
}


if (value === "desc") {
    sortedProducts.sort((a,b) => b.price - a.price)
}
    renderProducts(sortedProducts)
})
























// -----------------------------Add to cart-----------------------------------------------------------------------------------------




let cart = JSON.parse(localStorage.getItem("cart") || "[]" )


const addToCart = (id) => {
    
    const product = products.find((p) => p.id === id )
    if (!product) return;


        const existing = cart.find((item) => item.id === id )
        if (existing) {
            Swal.fire({
  title: `المنتح موجود ب الفعل`,
    text: `تمت اضافه${product.title}بالفعل`,

  icon: "info"
});
return;
        }




    cart.push({
        ...product,
        quanyity: 1, 
    })


localStorage.setItem("cart" ,JSON.stringify(cart))
ubdetCart()

    
    Swal.fire({
  title: "تمت اضافه المنتح",
  icon: "success",
//   draggable: true,
  confirmButtonText:"تمام"
});



}




const ubdetCart = () => {
    const iconCart = document.getElementById("cartCount")
    
 iconCart.textContent = cart.length;
}

ubdetCart()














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
    // default لو مفيش حاجة محفوظة، نخلي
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







