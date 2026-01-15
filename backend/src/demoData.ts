export type DemoRestaurant = {
  id: string;
  placeId: string;
  name: string;
  lat: number;
  lng: number;
  rating?: number;
  price?: number;
  openNow?: boolean;
  photoUrl?: string;
};

export const demoRestaurants: DemoRestaurant[] = [
  {
    id: "demo_1",
    placeId: "demo_place_1",
    name: "Bluebird Cafe",
    lat: 37.7749,
    lng: -122.4194,
    rating: 4.6,
    price: 2,
    openNow: true,
    photoUrl: "https://picsum.photos/seed/bluebird/640/360"
  },
  {
    id: "demo_2",
    placeId: "demo_place_2",
    name: "Golden Spoon Ramen",
    lat: 37.781,
    lng: -122.411,
    rating: 4.2,
    price: 1,
    openNow: false,
    photoUrl: "https://picsum.photos/seed/ramen/640/360"
  },
  {
    id: "demo_3",
    placeId: "demo_place_3",
    name: "Vista Grill",
    lat: 37.769,
    lng: -122.429,
    rating: 4.0,
    price: 3,
    openNow: true,
    photoUrl: "https://picsum.photos/seed/vista/640/360"
  }
];

