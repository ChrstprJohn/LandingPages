import { extras, money } from './content.js'
import { Donut, Quantity } from './ui.jsx'

export function CartItems({ lines, change, remove }) {
  if (!lines.length) return <div className="cart-empty"><h3>your box is empty</h3><p>No donuts yet. Pick a few favourites or build a box.</p><a className="small-link" href="/shop">pick some donuts →</a></div>

  return <ul className="cart-items">{lines.map(item => (
    <li className="cart-line" key={item.id}>
      {item.alt || item.art ? <Donut kind={item.art || item.id} sizes="60px" /> : <span className="item-initial" aria-hidden="true">{item.name[0]}</span>}
      <div><strong>{item.name}</strong><p>{item.price ? money(item.price) : 'free'} · {item.mixDescription || (item.alt ? 'donut' : 'add-on')}</p><button className="text-link" onClick={() => remove(item.id)} type="button" aria-label={`Remove ${item.name}`}>remove</button></div>
      <Quantity amount={item.quantity} onLess={() => change(item.id, -1)} onMore={() => change(item.id, 1)} canAdd={item.id !== 'gift'} lessLabel={`Remove one ${item.name}`} moreLabel={`Add one ${item.name}`} />
    </li>
  ))}</ul>
}

export function CartExtras({ items, change, includeGift = false }) {
  return <div className="cart-extras"><p>pairs well with</p><div className="cart-extra-grid">{extras.filter(item => includeGift || item.id !== 'gift').map(item => <button key={item.id} type="button" aria-label={`Add ${item.name}`} disabled={item.id === 'gift' && items.gift > 0} onClick={() => change(item.id, 1)}><span><strong>{item.name}</strong><small>{item.price ? money(item.price) : 'free'}</small></span><b aria-hidden="true">{items[item.id] ? '✓' : '+'}</b></button>)}</div></div>
}
