export const RESTAURANTS = [
  {
    slug: 'mcdonalds-usm',
    name: "McDonald's USM",
    emoji: '🍔',
    cuisine: 'Fast food · Burgers',
    rating: 4.8,
    reviews: '1.2k+',
    deliveryTime: '20-30 min',
    deliveryFee: 'RM 2.50',
    minOrder: 'RM 15.00',
    promo: 'Free delivery on orders above RM25',
    categories: [
      {
        name: 'Burgers & Meals',
        items: [
          { id: 'big-mac-meal', name: 'Big Mac Meal', description: 'Medium fries & drink', price: 18.99 },
          { id: 'mcchicken', name: 'McChicken', description: 'Crispy chicken patty', price: 8.5 },
          { id: 'double-cheeseburger', name: 'Double Cheeseburger', description: 'Two beef patties', price: 12.9 },
        ],
      },
      {
        name: 'Sides & Desserts',
        items: [
          { id: 'large-fries', name: 'Large Fries', description: 'Golden crispy fries', price: 5.99 },
          { id: 'mcflurry', name: 'McFlurry Oreo', description: 'Vanilla soft serve', price: 6.5 },
          { id: 'apple-pie', name: 'Apple Pie', description: 'Warm & crispy', price: 3.5 },
        ],
      },
    ],
  },
  {
    slug: 'kfc-gelugor',
    name: 'KFC Gelugor',
    emoji: '🍗',
    cuisine: 'Fast food · Fried chicken',
    rating: 4.6,
    reviews: '890+',
    deliveryTime: '25-35 min',
    deliveryFee: 'RM 3.00',
    minOrder: 'RM 18.00',
    promo: 'RM10 off with SYOK10',
    categories: [
      {
        name: 'Chicken',
        items: [
          { id: '2pc-meal', name: '2pc Chicken Meal', description: 'Rice, drink & coleslaw', price: 16.9 },
          { id: '9pc-bucket', name: '9pc Chicken Bucket', description: 'Share with friends', price: 39.9 },
          { id: 'zinger', name: 'Zinger Burger', description: 'Spicy fillet burger', price: 11.5 },
        ],
      },
      {
        name: 'Sides',
        items: [
          { id: 'wedges', name: 'Potato Wedges', description: 'Seasoned wedges', price: 7.9 },
          { id: 'coleslaw', name: 'Coleslaw', description: 'Creamy side', price: 4.5 },
        ],
      },
    ],
  },
  {
    slug: 'tealive-bukit-gambir',
    name: 'Tealive Bukit Gambir',
    emoji: '🧋',
    cuisine: 'Bubble tea · Drinks',
    rating: 4.7,
    reviews: '650+',
    deliveryTime: '15-25 min',
    deliveryFee: 'RM 2.00',
    minOrder: 'RM 12.00',
    promo: 'Buy 2 get 1 free selected drinks',
    categories: [
      {
        name: 'Milk Tea',
        items: [
          { id: 'brown-sugar', name: 'Brown Sugar Milk Tea', description: 'Signature pearl', price: 12.9 },
          { id: 'classic', name: 'Classic Milk Tea', description: 'Original recipe', price: 10.9 },
          { id: 'matcha', name: 'Matcha Latte', description: 'Japanese matcha', price: 13.5 },
        ],
      },
      {
        name: 'Fruit Tea',
        items: [
          { id: 'passion', name: 'Passion Fruit Tea', description: 'Refreshing', price: 11.9 },
          { id: 'lemon', name: 'Lemon Green Tea', description: 'Light & zesty', price: 10.5 },
        ],
      },
    ],
  },
  {
    slug: 'dominos-pizza',
    name: "Domino's Pizza",
    emoji: '🍕',
    cuisine: 'Pizza · Italian',
    rating: 4.5,
    reviews: '420+',
    deliveryTime: '30-40 min',
    deliveryFee: 'RM 3.50',
    minOrder: 'RM 20.00',
    promo: '30% off 2nd pizza',
    categories: [
      {
        name: 'Pizza',
        items: [
          { id: 'pepperoni', name: 'Pepperoni Passion', description: 'Regular 9"', price: 28.9 },
          { id: 'veggie', name: 'Veggie Supreme', description: 'Regular 9"', price: 26.9 },
          { id: 'hawaiian', name: 'Hawaiian Delight', description: 'Regular 9"', price: 27.5 },
        ],
      },
    ],
  },
  {
    slug: 'oldtown-white-coffee',
    name: 'Oldtown White Coffee',
    emoji: '☕',
    cuisine: 'Malaysian · Kopitiam',
    rating: 4.4,
    reviews: '310+',
    deliveryTime: '25-35 min',
    deliveryFee: 'RM 2.50',
    minOrder: 'RM 15.00',
    promo: null,
    categories: [
      {
        name: 'Rice & Noodles',
        items: [
          { id: 'nasi-lemak', name: 'Nasi Lemak Special', description: 'Sambal, egg, peanuts', price: 14.9 },
          { id: 'curry-mee', name: 'Curry Mee', description: 'Coconut curry broth', price: 12.5 },
        ],
      },
      {
        name: 'Drinks',
        items: [
          { id: 'white-coffee', name: 'White Coffee', description: 'Hot / iced', price: 5.9 },
          { id: 'teh-tarik', name: 'Teh Tarik', description: 'Pulled tea', price: 4.5 },
        ],
      },
    ],
  },
];

export function getRestaurantBySlug(slug) {
  return RESTAURANTS.find((r) => r.slug === slug);
}
