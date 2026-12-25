// Catalog: products and variants (shared with Sales/Inventory, POS fields only), categories and combos.
import React from 'react';
import RecordList from '../ui/RecordList';
import Tabs from '../ui/Tabs';
import { WS } from './ids';

export const PRODUCTS = '6aa8ea0c4a22ad87b728cf0b';
export const VARIANTS = '6aa90c161204328eb1af1b82';
export const PROD_CATEGORIES = '6aaa60e17d58b0f44930f052';
const P = {
  name: '6aa8ea0c4a22ad87b728cf0c', sale: '6aa8ea161204328eb1af1014', type: '6aa8ea161204328eb1af1017', price: '6aa8ea161204328eb1af1018',
  cost: '6aa8ea161204328eb1af1019', ref: '6aa8ea161204328eb1af101a', desc: '6aa8ea161204328eb1af101d', active: '6aa8ea161204328eb1af1021',
  unit: '6aa8ea304720c515252be609', categ: '6aaa612ee43d174ab374a1e5', taxes: '6aad156dbd43f55762c758c2', track: '6ac668b35e337edf2bf21647',
  variants: '6aa90c7d4a22ad87b728e9f1',
};
const V = {
  display: '6aa90cd04720c515252bf923', product: '6aa90c7d4a22ad87b728e9f0', ref: '6aa90c161204328eb1af1b83', barcode: '6aa90c161204328eb1af1b84',
  cost: '6aa90c69f363582dd37a6229', active: '6aa90c69f363582dd37a622e', price: '6aa90c9f4a22ad87b728e9fc', values: '6ab343927d58b0f4498fd58e',
};

export default function Catalog() {
  return (
    <Tabs title="Catalog" subtitle="Products are shared with Sales and Inventory" storageKey="pos-view-catalog-tab" tabs={[
      { key: 'products', label: 'Products', render: () => (
        <RecordList worksheetId={PRODUCTS} title="Products" columns={[P.name, P.ref, P.type, P.price, P.categ, P.taxes, P.track]}
          only={[P.name, P.ref, P.type, P.sale, P.active, P.price, P.cost, P.unit, P.categ, P.taxes, P.track, P.desc, P.variants]} lock={[P.variants]} />) },
      { key: 'variants', label: 'Variants & barcodes', render: () => (
        <RecordList worksheetId={VARIANTS} title="Product variants" subtitle="Barcodes and references the register scans and searches"
          columns={[V.display, V.ref, V.barcode, V.price, V.active]} only={[V.product, V.display, V.ref, V.barcode, V.values, V.price, V.cost, V.active]} />) },
      { key: 'categories', label: 'Product categories', render: () => <RecordList worksheetId={PROD_CATEGORIES} title="Product categories" subtitle="The register groups products by these" /> },
      { key: 'posCategories', label: 'POS categories', render: () => <RecordList worksheetId={WS.posCategories} title="POS categories" /> },
      { key: 'combos', label: 'Combos', render: () => <RecordList worksheetId={WS.combos} title="Product combos" subtitle="Choice slots offered when a combo product is sold" /> },
      { key: 'comboItems', label: 'Combo items', render: () => <RecordList worksheetId={WS.comboItems} title="Combo items" subtitle="The products inside each combo slot, with any extra price" /> },
    ]} />);
}
