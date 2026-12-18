import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {searchProducts,quoteMessage,validQty,readBasket} from './catalog.js'
const products=JSON.parse(fs.readFileSync('src/data/products.json'))
const site=JSON.parse(fs.readFileSync('src/data/site.json'))
test('all 62 services available',()=>assert.equal(searchProducts(products).length,62))
test('business card synonym finds relevant result first',()=>assert.equal(searchProducts(products,'business card','','relevance',site.synonyms)[0].id,'visiting-cards'))
test('category filters seven digital marketing services',()=>assert.equal(searchProducts(products,'','Digital marketing').length,7))
test('unrelated search returns no products',()=>assert.equal(searchProducts(products,'zzzyyy').length,0))
test('quantity validates whole numbers',()=>{for(const q of ['','1','500'])assert(validQty(q));for(const q of ['0','-1','1.5','abc'])assert(!validQty(q))})
test('combined WhatsApp message retains both configurations',()=>{const m=quoteMessage([{title:'Flyers',qty:'500',sel:{Size:'A4'}},{title:'Visiting Cards',qty:'250',sel:{Finish:'Matte'}}],{name:'Test'});for(const field of ['Flyers','Quantity / units: 500','Size: A4','Visiting Cards','Finish: Matte','Name: Test'])assert(m.includes(field))})
test('basket recovery filters unknown services and corrupt data',()=>{assert.deepEqual(readBasket({getItem:()=>'{bad'},products),[]);assert.equal(readBasket({getItem:()=>JSON.stringify([{key:'1',id:'flyers'},{key:'2',id:'invalid'}])},products).length,1)})
