export const navigation = [
  ['Home', '/'], ['Shop', '/shop'], ['Our Studio', '/about-us'], ['Journal', '/blog'], ['Contact', '/contact-us'],
]

export const categories = [
  { name: 'Living Room', slug: 'living', price: '$2,099 - $5,099' },
  { name: 'Dining', slug: 'dining', price: '$1,099 - $3,099' },
  { name: 'Office', slug: 'office', price: '$3,099 - $6,099' },
  { name: 'Bedroom', slug: 'bedroom', price: '$2,099 - $9,099' },
  { name: 'Lamps', slug: 'lamps', image: 'lamp', price: '$1,099 - $6,099' },
]

export const products = [
  { name: 'Studio Armchair', slug: 'modern-armchair', image: 'armchair', price: '$2,099', old: '3,399$' },
  { name: 'Platform King Bed', slug: 'king-size-bed', image: 'bed', price: '$1,199', old: '1,500$' },
  { name: 'Round Side Table', slug: 'cozy-table', image: 'table', price: '$699' },
  { name: 'Low Cabinet', slug: 'cupboard', image: 'cupboard', price: '$299' },
  { name: 'Wood Hanger', slug: 'hanger', image: 'hanger', price: '$99' },
  { name: 'Nook Nightstand', slug: 'luna-nightstand', image: 'nightstand', price: '$99' },
]

export const reviews = [
  { name: 'Home office', key: 'emily', quote: 'Start with a steady desk and a chair that supports you. Leave one area clear so you can switch from typing to writing without rearranging everything.' },
  { name: 'Living room', key: 'daniel', quote: 'Give yourself somewhere to land at the end of the day. A deep seat and a warm wood finish can make the room feel inviting with very little else around them.' },
  { name: 'Reading corner', key: 'sophia', quote: 'Set a comfortable chair beside a lamp and pull up a small table. A book, a drink, and a little light are all a reading corner really needs.' },
  { name: 'Small spaces', key: 'alex', quote: 'In a small room, start with a few pieces that fit well. Leave a clear path between them so the room is easy to use when several people are home.' },
]

export const posts = [
  { name: 'How to Bring a Room into Balance', slug: 'design-styling-tips', image: 'style', category: 'Furniture Guides' },
  { name: 'Set Up a Workspace That Fits', slug: 'office-setup-ideas', image: 'office', category: 'Office Design' },
  { name: 'Make Your Home Feel Lived In', slug: 'home-décor-inspiration', image: 'decor', category: 'Living Spaces' },
]

export const footerLinks = [
  ['Discover', [['Home', '/'], ['Shop', '/shop'], ['Our Studio', '/about-us'], ['Journal', '/blog'], ['FAQs', '/faq']]],
  ['Browse by room', [0, 3, 2, 1, 4].map((index) => [categories[index].name, `/shop/${categories[index].slug}`])],
  ['Help and policies', [
    ['Shipping Guide', '/legal/shipping'], ['Returns and Refunds', '/legal/refund-policy'],
    ['Privacy Policy', '/legal/privacy-policy'], ['Store Terms', '/legal/terms'], ['Contact', '/contact-us'],
  ]],
]
