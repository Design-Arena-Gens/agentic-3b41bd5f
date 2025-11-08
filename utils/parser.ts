export type UserIntent =
  | { type: 'help' }
  | { type: 'order_status'; orderId: string }
  | { type: 'inventory_lookup'; sku: string };

export function parseUserMessage(message: string): UserIntent {
  const text = message.trim().toLowerCase();
  if (text === 'help' || text === 'hi' || text === 'hello' || text.includes('help')) {
    return { type: 'help' };
  }

  const orderMatch = text.match(/\b(order|status|track)\s*#?\s*([a-z0-9-_.]+)/i);
  if (orderMatch && orderMatch[2]) {
    return { type: 'order_status', orderId: orderMatch[2] };
  }

  const invMatch = text.match(/\b(inventory|stock|qty|sku)\s*#?\s*([a-z0-9-_.]+)/i);
  if (invMatch && invMatch[2]) {
    return { type: 'inventory_lookup', sku: invMatch[2] };
  }

  return { type: 'help' };
}

export function helpText(): string {
  return [
    'Welcome! I can help with orders and inventory.',
    'Examples:',
    '? order 12345',
    '? status #A-987',
    '? inventory SKU-42',
    '? stock widget-01',
  ].join('\n');
}
