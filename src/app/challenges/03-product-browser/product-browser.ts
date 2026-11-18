import { Component, computed, linkedSignal, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
}

interface CartProduct {
  product: Product;
  quantity: number;
}

@Component({
  imports: [CurrencyPipe],
  selector: 'app-product-browser',
  template: `
    <div style="display:flex;">
      <div style="margin-right: 20px">
        <h2>Product Browser</h2>
        <select #categorySelect (change)="selectedCategory.set(categorySelect.value)">
          <option value="">All</option>
          @for (cat of categories; track cat) {
            <option>{{ cat }}</option>
          }
        </select>
        <input
          #box
          placeholder="search products"
          [value]="searchTerm()"
          (input)="searchTerm.set(box.value)"
        />
        <button (click)="toggleSort()">{{ sortDirection() }}</button>
        @let results = filteredProducts().length;
        <p>Showing {{ results }} of {{ products.length }} products</p>
        <ul>
          @for (product of sortedProducts(); track product.id) {
            <li (click)="this.selectedProduct.set(product)">
              {{ product.name }} - {{ product.price | currency }}
            </li>
          } @empty {
            <em>no results</em>
          }
        </ul>
      </div>
      <div>
        @if (selectedProduct(); as product) {
          <div>
            <h3>Product Details:</h3>
            <p>{{ product.name }}</p>
            <p>{{ product.category }}</p>
            <p>{{ product.price | currency }}</p>
            <button (click)="addToCart(product)">Add To Cart</button>
          </div>
        }
        <div>
          <h3>Cart</h3>
          @let cartItems = cart();
          @if (cartItems.length) {
            <ul>
              @for (cartItem of cartItems; track $index) {
                <li>
                  <p>{{ cartItem.product.name }} - {{ cartItem.product.price | currency }}</p>
                  <p>Quantity: {{ cartItem.quantity }}</p>
                </li>
              }
            </ul>
            <p>Total: {{ totalCartValue() | currency }}</p>
          } @else {
            <em>Your cart is empty</em>
          }
        </div>
      </div>
    </div>
  `,
})
export class ProductBrowser {
  protected readonly products: Product[] = [
    { id: 1, name: 'Lysol', category: 'cleaning', price: 2.45 },
    { id: 2, name: 'Ajax', category: 'cleaning', price: 3.45 },
    { id: 3, name: 'Scouring Pads', category: 'cleaning', price: 2.0 },
    { id: 4, name: 'Ground Beef', category: 'food', price: 9.45 },
    { id: 5, name: 'Yogurt', category: 'food', price: 2.34 },
    { id: 6, name: 'Brocoli', category: 'food', price: 1.5 },
    { id: 7, name: 'White Mushrooms', category: 'food', price: 2.45 },
    { id: 8, name: 'Black Henle', category: 'clothing', price: 12.45 },
    { id: 9, name: 'Yellow Dockers', category: 'clothing', price: 22.45 },
    { id: 10, name: 'Wife Beater', category: 'clothing', price: 2.45 },
  ];
  protected selectedCategory = signal('');
  protected searchTerm = signal<string>('');
  protected filteredProducts = computed(() =>
    this.filter(this.products, this.searchTerm(), this.selectedCategory()),
  );
  protected readonly categories = [...new Set(this.products.map((p) => p.category))];

  protected sortDirection = signal<'asc' | 'desc'>('asc');

  protected sortedProducts = computed(() => {
    const dir = this.sortDirection() === 'asc' ? 1 : -1;
    return [...this.filteredProducts()].sort((a, b) => (a.price - b.price) * dir);
  });

  protected selectedProduct = linkedSignal<Product[], Product | null>({
    source: this.sortedProducts,
    computation: (products, previous) => {
      const current = previous?.value;
      if (!current) return null;
      if (products.some((p) => p.id === current.id)) {
        return current;
      } else {
        return products[0] ?? null;
      }
    },
  });

  protected cart = signal<CartProduct[]>([]);

  protected totalCartValue = computed(() =>
    this.cart().reduce((acc, item) => {
      const p = item.product;
      return acc + p.price * item.quantity;
    }, 0),
  );

  protected addToCart(product: Product) {
    this.cart.update((prev) => {
      const inCart = prev.some((p) => p.product.id === product.id);
      if (inCart) {
        return prev.map((p) => {
          if (p.product.id === product.id) {
            return { ...p, quantity: ++p.quantity };
          } else {
            return { ...p };
          }
        });
      } else {
        return [...prev, { product, quantity: 1 }];
      }
    });
  }

  private filter(products: Product[], searchTerm: string, category: string) {
    const term = searchTerm.toLowerCase().trim();
    return this.products.filter(
      (p) => (!category || p.category === category) && p.name.toLowerCase().includes(term),
    );
  }

  protected toggleSort() {
    this.sortDirection.update((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  }
}
