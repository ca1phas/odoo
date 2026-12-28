// The icons of the pages: our name -> its name in Google Material Symbols Outlined, the only icon set the NOCOLY brand guide allows.
// After a new one: python3 tools/fonts.py <folder of the brand guide>; it stops at a name the set does not have.
export const SYMBOLS = {
  apps: 'apps', search: 'search', down: 'expand_more', up: 'expand_less', left: 'chevron_left', right: 'chevron_right', caret: 'arrow_drop_down', caretRight: 'arrow_right',
  filter: 'filter_alt', layers: 'layers', star: 'star', starOn: 'star', gear: 'settings', plus: 'add', x: 'close', check: 'check', minus: 'remove', clock: 'schedule', calendar: 'calendar_month',
  list: 'list', kanban: 'view_kanban', bar: 'bar_chart', line: 'show_chart', pie: 'pie_chart', pivot: 'pivot_table_chart', cards: 'grid_view', stacked: 'stacked_bar_chart',
  user: 'person', users: 'group', phone: 'call', mail: 'mail', edit: 'edit', download: 'download', external: 'open_in_new', sliders: 'tune', clip: 'attach_file', message: 'chat', note: 'sticky_note_2',
  bell: 'notifications', warn: 'warning', info: 'info', menu: 'menu', back: 'arrow_back', fwd: 'arrow_forward', swap: 'swap_horiz', dots: 'more_vert', lock: 'lock', truck: 'local_shipping',
  file: 'description', dollar: 'attach_money', tag: 'sell', box: 'inventory_2', cart: 'shopping_cart', wrench: 'build', factory: 'factory', car: 'directions_car', receipt: 'receipt_long',
  briefcase: 'work', trend: 'trending_up', target: 'target', refresh: 'refresh', print: 'print', link: 'link', flag: 'flag', home: 'home', book: 'menu_book', grid: 'calendar_view_month', play: 'play_arrow',
  asc: 'arrow_upward', desc: 'arrow_downward', fold: 'collapse_content', cash: 'payments', card: 'credit_card', erase: 'backspace', undo: 'undo', folder: 'folder', pos: 'point_of_sale',
};
// The launcher: one icon for each module, all in one colour.
export const MODULE_SYMBOLS = {
  crm: 'handshake', sales: 'trending_up', pos: 'point_of_sale', purchase: 'shopping_cart', inventory: 'inventory_2', manufacturing: 'factory', repairs: 'build', maintenance: 'engineering',
  fleet: 'directions_car', invoicing: 'receipt_long', expenses: 'payments', employees: 'badge', timeoff: 'beach_access', recruitment: 'person_search', project: 'account_tree', contacts: 'contacts',
};
