// Bismillahir Rohmanir Rohiim

// var client = contentful.createClient({
//   space: '1jucxgbb4wpt',
//   accessToken: 'EmEaDIrTAd8lb68MUeR1yWaEZksg1YKbvMiKWa7Ocqc',
// });
// console.log(client);

const openCart = document.querySelector('.cart-btn');
const plusCart = document.querySelector('.cart-items');
const prodCenter = document.querySelector('.products-center');
const cartOverlay = document.querySelector('.cart-overlay');
const cartEl = document.querySelector('.cart');
const closeBtn = document.querySelector('.close-cart');
const cartContent = document.querySelector('.cart-content');
const cartTotal = document.querySelector('.cart-total');
const clearCartBtn = document.querySelector('.clear-cart');

// cart
let cart = [];
// buttons
let buttonsDOM = [];

// fetch data
class Products {
  async getProducts() {
    // let contentful = await client.getEntries({
    //   content_type: 'shoppingCart',
    // });
    // console.log(contentful);
    try {
      let result = await fetch('products.json');
      let data = await result.json();
      let products = data.items;
      products = products.map((product) => {
        let { price, title } = product.fields;
        let { id } = product.sys;
        let image = product.fields.image.fields.file.url;
        return { price, title, id, image };
      });
      return products;
    } catch (error) {}
  }
}

// UI
class UI {
  displayUI(items) {
    let result = '';
    items.forEach((item) => {
      result += `<!-- single product -->
        <article class="product">
          <div class="img-container">
            <img
              src=${item.image}
              alt="product"
              class="product-img"
            />
            <button class="bag-btn" data-id=${item.id}>
              <i class="fas fa-shopping-cart"></i>
              add to bag
            </button>
          </div>
          <h3>${item.title}</h3>
          <h4>$${item.price}</h4>
        </article>
        <!-- end of single product -->
`;
    });
    prodCenter.innerHTML = result;
  }
  getBagButtons() {
    let buttons = [...document.querySelectorAll('.bag-btn')];
    buttonsDOM = buttons;
    buttons.forEach((button) => {
      let id = button.dataset.id;
      let cartItem = cart.find((item) => item.id === id);
      if (cartItem) {
        button.disabled = true;
        button.innerText = 'In Cart';
      }

      button.addEventListener('click', (event) => {
        event.target.disabled = true;
        event.target.innerText = 'In Cart';
        // call clicked product form local storage
        let inCart = { ...Storage.getProducts(id), amount: 1 };
        // save to cart
        cart = [...cart, inCart];
        // save clicked/added products to local storage
        Storage.saveCart(cart);
        // set cart values
        this.setCartValues(cart);
        // add items to cart
        this.addCart(inCart);
        // show cart
        this.showCart(cart);
      });
    });
  }
  setCartValues(cart) {
    let tempTotal = 0;
    let totalPrice = 0;
    cart.map((cart) => {
      tempTotal += cart.amount;
      totalPrice += cart.price * cart.amount;
    });
    plusCart.innerText = tempTotal;
    cartTotal.innerText = parseFloat(totalPrice.toFixed(2));
  }
  addCart(cart) {
    const div = document.createElement('div');
    div.classList.add('cart-item');
    div.innerHTML = `<img src=${cart.image} alt="" />
            <div>
              <h4>${cart.title}</h4>
              <h5>$${cart.price}</h5>
              <span class="remove-item" data-id=${cart.id}>remove</span>
            </div>
            <div>
              <i class="fas fa-chevron-up" data-id=${cart.id}></i>
              <span class="item-amount">${cart.amount}</span>
              <i class="fas fa-chevron-down" data-id=${cart.id}></i>
            </div>`;
    cartContent.appendChild(div);
  }
  showCart(cart) {
    cartOverlay.classList.add('transparentBcg');
    cartEl.classList.add('showCart');
  }
  setupAPP() {
    cart = Storage.getCart();
    this.setCartValues(cart);
    this.populateCart(cart);
    this.closeCart();
    this.plusCart();
  }
  closeCart() {
    closeBtn.addEventListener('click', () => {
      cartOverlay.classList.remove('transparentBcg');
      cartEl.classList.remove('showCart');
    });
  }
  populateCart(cart) {
    cart.forEach((cart) => this.addCart(cart));
  }
  plusCart() {
    openCart.addEventListener('click', this.showCart);
  }
  cartLogic() {
    this.removeItem();
    this.clearCart();
    this.arrowUp();
    this.arrowDown();
  }
  removeItem() {
    cartContent.addEventListener('click', (event) => {
      if (event.target.classList.contains('remove-item')) {
        const id = event.target.dataset.id;
        cart = cart.filter((item) => item.id !== id);
        Storage.saveCart(cart);
        this.setCartValues(cart);
        event.target.closest('.cart-item').remove();

        const button = document.querySelector(`.bag-btn[data-id="${id}"]`);
        if (button) {
          button.disabled = false;
          button.innerHTML = `<i class="fas fa-shopping-cart"></i> add to cart`;
        }
      }
    });
  }
  clearCart() {
    clearCartBtn.addEventListener('click', () => {
      cart = [];
      Storage.saveCart(cart);
      this.setCartValues(cart);
      cartContent.innerHTML = '';
      buttonsDOM.forEach((btn) => {
        btn.disabled = false;
        btn.innerHTML = `<i class="fas fa-shopping-cart"></i> add to cart`;
      });
    });
  }
  arrowUp() {
    cartContent.addEventListener('click', (event) => {
      if (event.target.classList.contains('fa-chevron-up')) {
        const id = event.target.dataset.id;
        let item = cart.find((item) => item.id === id);

        item.amount++;
        event.target.nextElementSibling.innerText = item.amount;
        Storage.saveCart(cart);
        this.setCartValues(cart);
      }
    });
  }
  // start of arrowDown()
  arrowDown() {
    cartContent.addEventListener('click', (event) => {
      if (event.target.classList.contains('fa-chevron-down')) {
        const id = event.target.dataset.id;
        let item = cart.find((item) => item.id === id);
        if (item.amount > 1) {
          item.amount--;
          event.target.previousElementSibling.innerText = item.amount;
          Storage.saveCart(cart);
          this.setCartValues(cart);
        }
      }
    });
  }
  // end of arrowDown()
}

// local storage
class Storage {
  static saveProducts(items) {
    localStorage.setItem('products', JSON.stringify(items));
  }
  static getProducts(id) {
    let product = JSON.parse(localStorage.getItem('products'));
    return product.find((item) => item.id === id);
  }
  static saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
  }
  static getCart() {
    return localStorage.getItem('cart')
      ? JSON.parse(localStorage.getItem('cart'))
      : [];
  }
}

document.addEventListener('DOMContentLoaded', () => {
  let ui = new UI();
  let products = new Products();
  ui.setupAPP();
  products
    .getProducts()
    .then((prod) => {
      ui.displayUI(prod);
      Storage.saveProducts(prod);
      ui.getBagButtons();
    })
    .then(() => {
      ui.cartLogic();
    });
});
