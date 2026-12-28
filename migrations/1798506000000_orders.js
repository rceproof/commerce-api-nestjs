exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    -- 상품에 재고 칸 추가 (지금 있는 상품은 10개씩)
    ALTER TABLE products ADD COLUMN stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0);
    UPDATE products SET stock = 10;

    -- 주문
    CREATE TABLE orders (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users (id),
      total INTEGER NOT NULL CHECK (total > 0),
      status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX orders_user_id_idx ON orders (user_id);

    -- 주문한 상품. 나중에 상품 이름이나 가격이 바뀌어도 주문할 때 값이 남아야 해서 따로 저장
    CREATE TABLE order_items (
      order_id INTEGER NOT NULL REFERENCES orders (id),
      product_id INTEGER NOT NULL REFERENCES products (id),
      name VARCHAR(255) NOT NULL,
      price INTEGER NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      PRIMARY KEY (order_id, product_id)
    );
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    DROP TABLE order_items;
    DROP TABLE orders;
    ALTER TABLE products DROP COLUMN stock;
  `);
};
