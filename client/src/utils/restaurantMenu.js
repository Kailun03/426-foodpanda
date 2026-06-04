export const TAB_POPULAR = '__popular';
export const TAB_PROMO = '__promo';

export function getAllMenuItems(restaurant) {
  return restaurant.categories.flatMap((cat) =>
    cat.items.map((item) => ({ ...item, categoryName: cat.name }))
  );
}

export function getMenuTabs(restaurant) {
  return [
    { id: TAB_POPULAR, label: 'Popular' },
    { id: TAB_PROMO, label: 'Promotions' },
    ...restaurant.categories.map((c) => ({ id: c.name, label: c.name })),
  ];
}

export function getItemsForTab(restaurant, tabId, searchQuery = '') {
  const all = getAllMenuItems(restaurant);
  const q = searchQuery.trim().toLowerCase();

  if (q) {
    return all.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    );
  }

  if (tabId === TAB_POPULAR) {
    const popular = all.filter((item) => item.popular);
    return popular.length ? popular : all.slice(0, 4);
  }

  if (tabId === TAB_PROMO) {
    const promo = all.filter((item) => item.isPromo);
    return promo.length ? promo : all.filter((item) => item.isNew).slice(0, 3);
  }

  return all.filter((item) => item.categoryName === tabId);
}

export function menuImageUrl(itemId) {
  return `/menu/${itemId}.png`;
}
