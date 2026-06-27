const { parse } = require('csv-parse/sync');

/**
 * Parse CSV buffer into array of transaction objects.
 * Expected columns: date, symbol, type, quantity, price, currency
 */
function parseCSV(buffer) {
  const records = parse(buffer, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  return records.map((row, i) => {
    const quantity = parseFloat(row.quantity);
    const price = parseFloat(row.price);

    if (!row.date || !row.symbol || !row.type) {
      throw new Error(`Row ${i + 2}: missing required fields (date, symbol, type)`);
    }
    if (isNaN(quantity) || isNaN(price)) {
      throw new Error(`Row ${i + 2}: quantity and price must be numbers`);
    }
    if (!['buy', 'sell'].includes(row.type.toLowerCase())) {
      throw new Error(`Row ${i + 2}: type must be 'buy' or 'sell'`);
    }

    return {
      date: row.date.trim(),
      symbol: row.symbol.trim().toUpperCase(),
      type: row.type.trim().toLowerCase(),
      quantity,
      price,
      currency: (row.currency || 'USD').trim().toUpperCase(),
    };
  });
}

module.exports = { parseCSV };
