export function buildMessage({product,qty,sel,name,phone,email,artwork}){
  const L=['Hello Gajanana Printing & Promotions, I would like a quotation.','',`Product: ${product.title}`,`Category: ${product.category}`]
  if(qty)L.push(`Quantity: ${qty}`)
  Object.entries(sel||{}).forEach(([k,v])=>v&&L.push(`${k}: ${v}`))
  if(artwork)L.push(`Artwork file (I will attach it here): ${artwork}`)
  L.push('',`Name: ${name}`,`Phone: ${phone}`);if(email)L.push(`Email: ${email}`)
  return L.join('\n')
}
export const waUrl=(num,msg='')=>`https://wa.me/${num}${msg?`?text=${encodeURIComponent(msg)}`:''}`
