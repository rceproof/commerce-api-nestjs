exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE cart_items (
      user_id INTEGER NOT NULL REFERENCES users (id),
      product_id INTEGER NOT NULL REFERENCES products (id),
      quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 99),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (user_id, product_id)
    );
  `);
};

exports.down = (pgm) => {
  pgm.sql('DROP TABLE cart_items');
};
