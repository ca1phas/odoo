# J. Delivery methods and shipping

[Back to the overview](README.md). 73 items: 59 same, 6 different, 7 missing, 1 in another module; 9 technical ones stand at the end and are not counted.

## Screens

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="j-001"></a>J-001 | form of choose.delivery.carrier `delivery:choose_delivery_carrier_view_form` | [choose_delivery_carrier_views.xml:3](../../addons/delivery/wizard/choose_delivery_carrier_views.xml#L3) | Same | Orders › Add Shipping (window) |   | [S-393](tests.md#s-393) UF:SALES-09.3 |
| <a id="j-002"></a>J-002 | form of choose.delivery.carrier `delivery_mondialrelay:choose_delivery_carrier_view_form` | [choose_delivery_carrier_views.xml:3](../../addons/delivery_mondialrelay/wizard/choose_delivery_carrier_views.xml#L3) | Missing |   | Parcel shops of Mondial Relay, France and neighbours |   |
| <a id="j-003"></a>J-003 | form of delivery.carrier `view_delivery_carrier_form` | [delivery_carrier_views.xml:38](../../addons/delivery/views/delivery_carrier_views.xml#L38) | Same | Delivery Methods › form |   | [S-393](tests.md#s-393) [S-506](tests.md#s-506) |
| <a id="j-004"></a>J-004 | list of delivery.carrier `view_delivery_carrier_tree` | [delivery_carrier_views.xml:4](../../addons/delivery/views/delivery_carrier_views.xml#L4) | Same | Delivery Methods › All |   | [S-393](tests.md#s-393) |
| <a id="j-005"></a>J-005 | form of delivery.price.rule `view_delivery_price_rule_form` | [delivery_price_rule_views.xml:4](../../addons/delivery/views/delivery_price_rule_views.xml#L4) | Same | Delivery Price Rules › form |   | [S-394](tests.md#s-394) [S-417](tests.md#s-417) |
| <a id="j-006"></a>J-006 | list of delivery.price.rule `view_delivery_price_rule_tree` | [delivery_price_rule_views.xml:32](../../addons/delivery/views/delivery_price_rule_views.xml#L32) | Same | Delivery Methods › Pricing (table) |   | [S-393](tests.md#s-393) [S-409](tests.md#s-409) |

## Buttons

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="j-008"></a>J-008 | Update `choose.delivery.carrier.button_confirm` | [choose_delivery_carrier_views.xml:39](../../addons/delivery/wizard/choose_delivery_carrier_views.xml#L39) · [choose_delivery_carrier_views.xml:46](../../addons/delivery/wizard/choose_delivery_carrier_views.xml#L46) · and 1 more | Same | Orders › Add Shipping |   | [S-393](tests.md#s-393) |
| <a id="j-009"></a>J-009 | Get rate `choose.delivery.carrier.update_price` | [choose_delivery_carrier_views.xml:23](../../addons/delivery/wizard/choose_delivery_carrier_views.xml#L23) | Same | Orders › Add Shipping (asks the courier when the method is added) | Tried with a made-up courier; a real booking needs an account | [S-1439](tests.md#s-1439) |
| <a id="j-011"></a>J-011 | No debug `delivery.carrier.toggle_debug` | [delivery_carrier_views.xml:67](../../addons/delivery/views/delivery_carrier_views.xml#L67) · [delivery_carrier_views.xml:75](../../addons/delivery/views/delivery_carrier_views.xml#L75) | Different | Courier Shipments; log of the connection in the Integration Center | The answer of the courier stands on each parcel; the requests themselves are in the log of the Integration Center | [S-1403](tests.md#s-1403) |
| <a id="j-012"></a>J-012 | Production Environment `delivery.carrier.toggle_prod_environment` | [delivery_carrier_views.xml:48](../../addons/delivery/views/delivery_carrier_views.xml#L48) · [delivery_carrier_views.xml:58](../../addons/delivery/views/delivery_carrier_views.xml#L58) | Different | Integration Center › the connection | The account decides whether it is a test or the real thing, for all methods of that courier together |   |

## Filters

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="j-013"></a>J-013 | Archived `delivery.carrier.inactive` | [delivery_carrier_views.xml:30](../../addons/delivery/views/delivery_carrier_views.xml#L30) | Same | Delivery Methods › Archived |   | [A-2071](tests.md#a-2071) [S-479](tests.md#s-479) |

## Groups

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="j-014"></a>J-014 | Provider `delivery.carrier.provider` | [delivery_carrier_views.xml:32](../../addons/delivery/views/delivery_carrier_views.xml#L32) | Same | Delivery Methods › By Provider |   | [S-1237](tests.md#s-1237) |

## Fields

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="j-015"></a>J-015 | Shipping Method `choose.delivery.carrier.carrier_id` | [choose_delivery_carrier_views.xml:10](../../addons/delivery/wizard/choose_delivery_carrier_views.xml#L10) | Same | Transfers › Carrier |   | [S-419](tests.md#s-419) [S-125](tests.md#s-125) [S-136](tests.md#s-136) |
| <a id="j-016"></a>J-016 | Delivery Message `choose.delivery.carrier.delivery_message` | [choose_delivery_carrier_views.xml:33](../../addons/delivery/wizard/choose_delivery_carrier_views.xml#L33) | Same | Orders › Delivery Message |   | UF:SALES-09.4 |
| <a id="j-017"></a>J-017 | Cost `choose.delivery.carrier.display_price` | [choose_delivery_carrier_views.xml:22](../../addons/delivery/wizard/choose_delivery_carrier_views.xml#L22) | Same | Orders › Add Shipping (Cost) |   | [S-393](tests.md#s-393) |
| <a id="j-018"></a>J-018 | Invoicing Message `choose.delivery.carrier.invoicing_message` | [choose_delivery_carrier_views.xml:30](../../addons/delivery/wizard/choose_delivery_carrier_views.xml#L30) | Missing | Orders › Add Shipping | A sentence that says what will be charged |   |
| <a id="j-019"></a>J-019 | Last Relay Selected `choose.delivery.carrier.mondialrelay_last_selected` | [choose_delivery_carrier_views.xml:11](../../addons/delivery_mondialrelay/wizard/choose_delivery_carrier_views.xml#L11) | Missing | Orders › Add Shipping | A courier for France, Belgium, Spain … |   |
| <a id="j-020"></a>J-020 | Total Order Weight `choose.delivery.carrier.total_weight` | [choose_delivery_carrier_views.xml:13](../../addons/delivery/wizard/choose_delivery_carrier_views.xml#L13) | Same | Orders › Add Shipping › Total Order Weight | Empty as a rule; what is typed counts once | [S-1447](tests.md#s-1447) [S-1448](tests.md#s-1448) |
| <a id="j-022"></a>J-022 | Cash on Delivery `delivery.carrier.allow_cash_on_delivery` | [delivery_carrier_views.xml:99](../../addons/delivery/views/delivery_carrier_views.xml#L99) | Other module | Delivery Methods | Not there: for the web shop |   |
| <a id="j-023"></a>J-023 | Amount `delivery.carrier.amount` | [delivery_carrier_views.xml:125](../../addons/delivery/views/delivery_carrier_views.xml#L125) | Same | Delivery Methods › Amount |   | [S-478](tests.md#s-478) |
| <a id="j-024"></a>J-024 | Carrier Description `delivery.carrier.carrier_description` | [delivery_carrier_views.xml:195](../../addons/delivery/views/delivery_carrier_views.xml#L195) | Same | Delivery Methods › Description |   | [S-506](tests.md#s-506) |
| <a id="j-025"></a>J-025 | Company `delivery.carrier.company_id` | [delivery_carrier_views.xml:12](../../addons/delivery/views/delivery_carrier_views.xml#L12) | Different | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it | [S-633](tests.md#s-633) [S-631](tests.md#s-631) |
| <a id="j-026"></a>J-026 | Countries `delivery.carrier.country_ids` | [delivery_carrier_views.xml:13](../../addons/delivery/views/delivery_carrier_views.xml#L13) | Same | Delivery Methods › Countries |   | [S-411](tests.md#s-411) |
| <a id="j-027"></a>J-027 | Provider `delivery.carrier.delivery_type` | [delivery_carrier_views.xml:11](../../addons/delivery/views/delivery_carrier_views.xml#L11) | Same | Delivery Methods › Provider |   | [S-393](tests.md#s-393) [S-477](tests.md#s-477) |
| <a id="j-028"></a>J-028 | Excluded Tags `delivery.carrier.excluded_tag_ids` | [delivery_carrier_views.xml:17](../../addons/delivery/views/delivery_carrier_views.xml#L17) | Same | Delivery Methods › Excluded Tags |   | [S-416](tests.md#s-416) |
| <a id="j-029"></a>J-029 | Additional margin `delivery.carrier.fixed_margin` | [delivery_carrier_views.xml:117](../../addons/delivery/views/delivery_carrier_views.xml#L117) | Same | Delivery Methods › Fixed Margin |   | [S-393](tests.md#s-393) |
| <a id="j-030"></a>J-030 | Fixed Price `delivery.carrier.fixed_price` | [delivery_carrier_views.xml:108](../../addons/delivery/views/delivery_carrier_views.xml#L108) | Same | Delivery Methods › Fixed Price |   | [S-477](tests.md#s-477) |
| <a id="j-031"></a>J-031 | Free if order amount is above `delivery.carrier.free_over` | [delivery_carrier_views.xml:120](../../addons/delivery/views/delivery_carrier_views.xml#L120) | Same | Delivery Methods › Free if order amount is above |   | [S-478](tests.md#s-478) |
| <a id="j-032"></a>J-032 | Integration Level `delivery.carrier.integration_level` | [delivery_carrier_views.xml:100](../../addons/delivery/views/delivery_carrier_views.xml#L100) | Same | Delivery Methods › Integration Level |   | [S-1418](tests.md#s-1418) |
| <a id="j-033"></a>J-033 | Invoice Policy `delivery.carrier.invoice_policy` | [delivery_carrier_views.xml:134](../../addons/delivery/views/delivery_carrier_views.xml#L134) | Same | Delivery Methods › Invoicing Policy |   | [S-414](tests.md#s-414) [S-420](tests.md#s-420) |
| <a id="j-034"></a>J-034 | Margin on Rate `delivery.carrier.margin` | [delivery_carrier_views.xml:113](../../addons/delivery/views/delivery_carrier_views.xml#L113) | Same | Delivery Methods › Margin on Rate |   | [S-393](tests.md#s-393) |
| <a id="j-035"></a>J-035 | Max Volume `delivery.carrier.max_volume` | [delivery_carrier_views.xml:15](../../addons/delivery/views/delivery_carrier_views.xml#L15) | Same | Delivery Methods › Max Volume |   | [S-410](tests.md#s-410) |
| <a id="j-036"></a>J-036 | Max Weight `delivery.carrier.max_weight` | [delivery_carrier_views.xml:14](../../addons/delivery/views/delivery_carrier_views.xml#L14) | Same | Delivery Methods › Max Weight |   | [S-398](tests.md#s-398) |
| <a id="j-037"></a>J-037 | Brand Code `delivery.carrier.mondialrelay_brand` | [views.xml:11](../../addons/delivery_mondialrelay/views/views.xml#L11) | Missing | Delivery Methods | A courier for France, Belgium, Spain … |   |
| <a id="j-038"></a>J-038 | Must Have Tags `delivery.carrier.must_have_tag_ids` | [delivery_carrier_views.xml:16](../../addons/delivery/views/delivery_carrier_views.xml#L16) | Same | Delivery Methods › Must Have Tags |   | [S-415](tests.md#s-415) |
| <a id="j-039"></a>J-039 | Carrier `delivery.carrier.name` | [delivery_carrier_views.xml:10](../../addons/delivery/views/delivery_carrier_views.xml#L10) | Same | Delivery Methods › Delivery Method |   | [S-393](tests.md#s-393) |
| <a id="j-040"></a>J-040 | Price Rule `delivery.carrier.price_rule_ids` | [delivery_carrier_views.xml:145](../../addons/delivery/views/delivery_carrier_views.xml#L145) | Same | Delivery Methods › Pricing |   | [S-393](tests.md#s-393) [S-409](tests.md#s-409) |
| <a id="j-041"></a>J-041 | Delivery Product `delivery.carrier.product_id` | [delivery_carrier_views.xml:132](../../addons/delivery/views/delivery_carrier_views.xml#L132) | Same | Delivery Methods › Delivery Product |   | [S-393](tests.md#s-393) |
| <a id="j-042"></a>J-042 | Routes `delivery.carrier.route_ids` | [delivery_view.xml:9](../../addons/stock_delivery/views/delivery_view.xml#L9) | Missing | Delivery Methods | A route chosen by the delivery method |   |
| <a id="j-043"></a>J-043 | Sequence `delivery.carrier.sequence` | [delivery_carrier_views.xml:9](../../addons/delivery/views/delivery_carrier_views.xml#L9) | Same | Delivery Methods › Sequence |   | [S-393](tests.md#s-393) |
| <a id="j-044"></a>J-044 | Insurance Percentage `delivery.carrier.shipping_insurance` | [delivery_carrier_views.xml:138](../../addons/delivery/views/delivery_carrier_views.xml#L138) | Same | Delivery Methods › Insurance Percentage | Passed on to EasyParcel, FedEx, DHL Express and UPS, as a percentage of what the customer pays; not tried with an account. Not yet for Delyva | **not tested** |
| <a id="j-045"></a>J-045 | States `delivery.carrier.state_ids` | [delivery_carrier_views.xml:163](../../addons/delivery/views/delivery_carrier_views.xml#L163) | Same | Delivery Methods › States |   | [S-413](tests.md#s-413) |
| <a id="j-046"></a>J-046 | Tracking Link `delivery.carrier.tracking_url` | [delivery_carrier_views.xml:133](../../addons/delivery/views/delivery_carrier_views.xml#L133) | Same | Delivery Methods › Tracking Link |   | [S-408](tests.md#s-408) |
| <a id="j-049"></a>J-049 | Zip Prefixes `delivery.carrier.zip_prefix_ids` | [delivery_carrier_views.xml:168](../../addons/delivery/views/delivery_carrier_views.xml#L168) | Same | Delivery Methods › Zip Prefixes |   | [S-412](tests.md#s-412) |
| <a id="j-050"></a>J-050 | Sale Base Price `delivery.price.rule.list_base_price` | [delivery_price_rule_views.xml:22](../../addons/delivery/views/delivery_price_rule_views.xml#L22) | Same | Delivery Price Rules › Sale Base Price |   | [S-394](tests.md#s-394) |
| <a id="j-051"></a>J-051 | Sale Price `delivery.price.rule.list_price` | [delivery_price_rule_views.xml:24](../../addons/delivery/views/delivery_price_rule_views.xml#L24) | Same | Delivery Price Rules › Sale Price |   | [S-394](tests.md#s-394) [S-395](tests.md#s-395) |
| <a id="j-052"></a>J-052 | Maximum Value `delivery.price.rule.max_value` | [delivery_price_rule_views.xml:17](../../addons/delivery/views/delivery_price_rule_views.xml#L17) | Same | Delivery Price Rules › Maximum Value |   | [S-394](tests.md#s-394) |
| <a id="j-053"></a>J-053 | Name `delivery.price.rule.name` | [delivery_price_rule_views.xml:10](../../addons/delivery/views/delivery_price_rule_views.xml#L10) | Same | Delivery Price Rules › Name |   | [S-417](tests.md#s-417) |
| <a id="j-054"></a>J-054 | Operator `delivery.price.rule.operator` | [delivery_price_rule_views.xml:16](../../addons/delivery/views/delivery_price_rule_views.xml#L16) | Same | Delivery Price Rules › Operator |   | [S-394](tests.md#s-394) |
| <a id="j-055"></a>J-055 | Sequence `delivery.price.rule.sequence` | [delivery_price_rule_views.xml:37](../../addons/delivery/views/delivery_price_rule_views.xml#L37) | Same | Delivery Price Rules › Sequence |   | [S-394](tests.md#s-394) |
| <a id="j-056"></a>J-056 | Variable `delivery.price.rule.variable` | [delivery_price_rule_views.xml:15](../../addons/delivery/views/delivery_price_rule_views.xml#L15) | Same | Delivery Price Rules › Variable |   | [S-394](tests.md#s-394) [S-395](tests.md#s-395) |
| <a id="j-057"></a>J-057 | Variable Factor `delivery.price.rule.variable_factor` | [delivery_price_rule_views.xml:26](../../addons/delivery/views/delivery_price_rule_views.xml#L26) | Same | Delivery Price Rules › Variable Factor |   | [S-394](tests.md#s-394) [S-395](tests.md#s-395) |

## What happens by itself

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="j-058"></a>J-058 | Only the delivery methods that fit are offered | [choose_delivery_carrier.py:63](../../addons/delivery/wizard/choose_delivery_carrier.py#L63) | Different | Orders › Add Shipping | All are offered; one that does not fit is refused, with the reason | [S-398](tests.md#s-398) [S-409](tests.md#s-409) |
| <a id="j-059"></a>J-059 | Only delivery methods that fit the address, weight, volume and tags are taken | [delivery_carrier.py:182](../../addons/delivery/models/delivery_carrier.py#L182) | Same | Delivery Methods |   | [S-398](tests.md#s-398) [S-415](tests.md#s-415) [S-416](tests.md#s-416) [A-790](tests.md#a-790) |
| <a id="j-060"></a>J-060 | Price by rules, margin, free above an amount | [delivery_carrier.py:455](../../addons/delivery/models/delivery_carrier.py#L455) | Same | Delivery Methods; Delivery Price Rules |   | [S-409](tests.md#s-409) [S-478](tests.md#s-478) [A-779](tests.md#a-779) |

## Refusals and warnings

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="j-061"></a>J-061 | %(carrier)s Error: | [choose_delivery_carrier.py:50](../../addons/delivery/wizard/choose_delivery_carrier.py#L50) | Same | Orders › Add Shipping |   | [S-398](tests.md#s-398) [S-409](tests.md#s-409) |
| <a id="j-062"></a>J-062 | warning | [choose_delivery_carrier.py:55](../../addons/delivery/wizard/choose_delivery_carrier.py#L55) | Same | Orders › Add Shipping |   | [S-398](tests.md#s-398) [S-409](tests.md#s-409) |
| <a id="j-063"></a>J-063 | error_message | [choose_delivery_carrier.py:80](../../addons/delivery/wizard/choose_delivery_carrier.py#L80) | Same | Orders › Add Shipping |   | [S-398](tests.md#s-398) [S-409](tests.md#s-409) |
| <a id="j-064"></a>J-064 | CHECK (margin >= -1) \| Margin cannot be lower than -100% | [delivery_carrier.py:112](../../addons/delivery/models/delivery_carrier.py#L112) | Same | Delivery Methods › Margin on Rate |   | [A-226](tests.md#a-226) |
| <a id="j-065"></a>J-065 | CHECK(shipping_insurance >= 0 AND shipping_insurance &lt;= 100) \| The shipping insurance must be a percentage between 0 and 100. | [delivery_carrier.py:116](../../addons/delivery/models/delivery_carrier.py#L116) | Same | Delivery Methods › Insurance Percentage |   | [S-1419](tests.md#s-1419) |
| <a id="j-066"></a>J-066 | Carrier %s cannot have the same tag in both Must Have Tags and Excluded Tags. | [delivery_carrier.py:125](../../addons/delivery/models/delivery_carrier.py#L125) | Same | Delivery Methods › Must Have Tags, Excluded Tags |   | [S-952](tests.md#s-952) [S-953](tests.md#s-953) |
| <a id="j-071"></a>J-071 | Not available for current order | [delivery_carrier.py:504](../../addons/delivery/models/delivery_carrier.py#L504) | Same | Orders › Add Shipping |   | [S-409](tests.md#s-409) |
| <a id="j-072"></a>J-072 | unique (name) \| Prefix already exists! | [delivery_zip_prefix.py:27](../../addons/delivery/models/delivery_zip_prefix.py#L27) | Different | Delivery Methods › Zip Prefixes | A text on the method instead of a list of prefixes | [S-412](tests.md#s-412) |
| <a id="j-073"></a>J-073 | You cannot delete the deliveries product category as it is used on the delivery carriers products. | [product_category.py:14](../../addons/delivery/models/product_category.py#L14) | Same | Product Categories | Nobody deletes a category in the lists | N02 |
| <a id="j-074"></a>J-074 | You can not update the shipping costs on an order where it was already invoiced! The following delivery lines (product, invoiced quantity and price) have already been processed: | [sale_order.py:61](../../addons/delivery/models/sale_order.py#L61) | Same | Orders › Add Shipping |   | UF:SALES-09.8 |
| <a id="j-075"></a>J-075 | Please, choose a Parcel Point | [choose_delivery_carrier.py:46](../../addons/delivery_mondialrelay/wizard/choose_delivery_carrier.py#L46) | Missing |   | For another country |   |
| <a id="j-076"></a>J-076 | UserError(error) | [sale_order.py:17](../../addons/delivery_mondialrelay/models/sale_order.py#L17) | Missing |   | For another country |   |
| <a id="j-077"></a>J-077 | The package cannot be created because the total weight of the products in the picking is 0.0 %s | [delivery_carrier.py:120](../../addons/stock_delivery/models/delivery_carrier.py#L120) | Same | Orders › Add Shipping |   | [S-1421](tests.md#s-1421) |
| <a id="j-078"></a>J-078 | The package cannot be created because the total weight of the products in the picking is 0.0 %s | [delivery_carrier.py:200](../../addons/stock_delivery/models/delivery_carrier.py#L200) | Same | Transfers › Validate, Send to Shipper |   | [S-1417](tests.md#s-1417) |
| <a id="j-079"></a>J-079 | There is no matching delivery rule. | [delivery_carrier.py:272](../../addons/stock_delivery/models/delivery_carrier.py#L272) | Same | Orders › Add Shipping |   | [S-409](tests.md#s-409) |
| <a id="j-080"></a>J-080 | You cannot pack products into the same package when they have different carriers (i.e. check that all of their transfers have a carrier assigned and are using the same carrier). | [stock_move.py:122](../../addons/stock_delivery/models/stock_move.py#L122) | Same | Batch Transfers › Put In Pack |   | [S-956](tests.md#s-956) [S-957](tests.md#s-957) [S-958](tests.md#s-958) |
| <a id="j-081"></a>J-081 | Your delivery method has no redirect on courier provider's website to track this order. | [stock_picking.py:199](../../addons/stock_delivery/models/stock_picking.py#L199) | Different | Transfers › Tracking URL | A link in the form; without one the field is empty and nothing is said | [S-125](tests.md#s-125) |
| <a id="j-082"></a>J-082 | Package too heavy!: | [stock_put_in_pack.py:43](../../addons/stock_delivery/wizard/stock_put_in_pack.py#L43) | Same | Transfers › Put In Pack |   | [S-588](tests.md#s-588) [S-619](tests.md#s-619) |

## Technical, not counted

| No. | Odoo 19 | Where in Odoo | Why |
|---|---|---|---|
| J-007 | Discard `choose.delivery.carrier.?Discard` | [choose_delivery_carrier_views.xml:55](../../addons/delivery/wizard/choose_delivery_carrier_views.xml#L55) | Closes a window |
| J-010 | Install more Providers `delivery.carrier.install_more_provider` | [delivery_carrier_views.xml:97](../../addons/delivery/views/delivery_carrier_views.xml#L97) | Installs an Odoo module |
| J-021 | Weight Uom Name `choose.delivery.carrier.weight_uom_name` | [choose_delivery_carrier_views.xml:14](../../addons/delivery/wizard/choose_delivery_carrier_views.xml#L14) | The label of a unit (kg, m³, mm) |
| J-047 | Volume unit of measure label `delivery.carrier.volume_uom_name` | [delivery_carrier_views.xml:179](../../addons/delivery/views/delivery_carrier_views.xml#L179) | The label of a unit (kg, m³, mm) |
| J-048 | Weight unit of measure label `delivery.carrier.weight_uom_name` | [delivery_carrier_views.xml:174](../../addons/delivery/views/delivery_carrier_views.xml#L174) | The label of a unit (kg, m³, mm) |
| J-067 | Invalid source document type | [delivery_carrier.py:211](../../addons/delivery/models/delivery_carrier.py#L211) | Technical |
| J-068 | Invalid source document type | [delivery_carrier.py:224](../../addons/delivery/models/delivery_carrier.py#L224) | Technical |
| J-069 | Invalid source document type | [delivery_carrier.py:242](../../addons/delivery/models/delivery_carrier.py#L242) | Technical |
| J-070 | Invalid source document type | [delivery_carrier.py:260](../../addons/delivery/models/delivery_carrier.py#L260) | Technical |
