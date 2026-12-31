exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    -- 카드 결제. 실패하면 다시 시도할 수 있어서 주문 하나에 여러 줄이 생길 수 있음
    CREATE TABLE payments (
      id SERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders (id),
      order_uid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
      amount INTEGER NOT NULL CHECK (amount > 0),
      status VARCHAR(20) NOT NULL DEFAULT 'ready' CHECK (status IN ('ready', 'done', 'failed', 'cancelled')),
      payment_key VARCHAR(200) UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX payments_order_id_idx ON payments (order_id);
  `);
};

exports.down = (pgm) => {
  pgm.sql('DROP TABLE payments');
};
