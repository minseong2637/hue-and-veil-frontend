import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {products,shades} from '../js/data.js';
import {filterProducts,filtersFromURL,filtersToURL,variantImage,gallery,detailURL,collectionURL,available} from '../js/catalog-data.js';
const parse=s=>filtersFromURL(new URLSearchParams(s));
const ids=f=>filterProducts(f).map(p=>p.id);
assert.equal(ids(parse('')).length,5);
assert.deepEqual(ids(parse('category=LIPS&category=CHEEKS')),['lip-tint','blush','lip-oil']);
assert.deepEqual(ids(parse('category=LIPS&min=23000&max=30000&shade=coral&stock=1')),['lip-tint']);
assert.deepEqual(ids(parse('sort=price-asc')),['lip-oil','lip-tint','highlight','blush','palette']);
assert.deepEqual(ids(parse('sort=price-desc')),['palette','blush','highlight','lip-tint','lip-oil']);
assert.deepEqual(ids(parse('max=1000')),[]);
assert.deepEqual(ids(parse('group=sets')),['palette']);
assert.deepEqual(parse('category=FAKE&min=garbage&sort=bad'),parse(''));
assert.deepEqual(parse('min=40000&max=10000').min,10000);
assert.deepEqual(parse('min=-10&max=999999'),parse(''));
const f=parse('category=LIPS&category=EYES&shade=nude&min=21000&max=42000&stock=1&sort=price-desc');
assert.deepEqual(filtersFromURL(filtersToURL(f)),f);
assert.equal(collectionURL('CHEEKS'),'collection.html?category=CHEEKS');
assert.equal(detailURL('lip-tint','coral'),'product.html?id=lip-tint&shade=coral');
const files=new Set();
for(const p of products)for(const s of shades){
 const image=variantImage(p.id,s.id);files.add(image);assert.ok(available(p.id,s.id));assert.equal(gallery(p.id,s.id).length,3);
 for(const asset of gallery(p.id,s.id))assert.ok(existsSync(new URL('../assets/images/'+asset,import.meta.url)),asset);
}
assert.equal(files.size,15);
assert.equal(available('invalid','rose'),false);
assert.equal(available('lip-tint','invalid'),false);
console.log('PASS: category union, cross-filter intersection, stock, price range, sort, empty state, URL normalization and restoration, 15 distinct variant assets and 45 gallery references.');
